// backend/server.js
// Themis — conversation state machine + three API routes
// State machine: INTAKE → CONFIRM → COLLECT → REVIEW → GENERATE
// State is CLIENT-SIDE — frontend sends current state with every request
// Backend is stateless — no sessions, no database

import express from 'express'
import cors from 'cors'
import { callLLM, checkHealth } from './services/llm.js'
import { buildIntakePrompt } from './prompts/intake.js'
import { buildCollectPrompt } from './prompts/collect.js'
import { buildGeneratePrompt, extractAuthorityContext, extractRightsContext }
  from './prompts/generate.js'
import { buildRightsPrompt } from './prompts/rights.js'
import { classifyIssue } from './issue-classifier.js'
import { authorities, getAuthority, getRequiredFields }
  from './authority-config.js'
import { rightsDatabase, getRights, getSharedContext }
  from './rights-database.js'

// ─── HELPER FUNCTIONS ────────────────────────────────────────────────────────

/**
 * Maps country + domain to authority-config key.
 * IN + ecommerce → IN_ECOMMERCE
 * IN + airlines  → IN_AIRLINES
 * @param {string} country - e.g. "IN"
 * @param {string} domain  - e.g. "ecommerce"
 * @returns {string}
 */
function buildAuthorityId(country, domain) {
  return `${country.toUpperCase()}_${domain.toUpperCase()}`
}

/**
 * Parses CLASSIFICATION: IN|ecommerce|Zepto from Gemma response.
 * Returns null if signal not found or malformed.
 * @param {string} text
 * @returns {{ country: string, domain: string, company: string }|null}
 */
function parseClassificationSignal(text) {
  const match = text.match(/CLASSIFICATION:\s*([A-Z]{2})\|(\w+)\|(.+)/)
  if (!match) return null
  return {
    country: match[1].trim(),
    domain: match[2].trim().toLowerCase(),
    company: match[3].trim()
  }
}

/**
 * Extracts [FIELD: key = value] tags from Gemma response.
 * Returns object of extracted key-value pairs.
 * @param {string} text
 * @returns {object}
 */
function parseFieldTags(text) {
  const regex = /\[FIELD:\s*(\w+)\s*=\s*([^\]]+)\]/g
  const fields = {}
  let match
  while ((match = regex.exec(text)) !== null) {
    const key = match[1].trim()
    const value = match[2].trim()
    if (key && value) fields[key] = value
  }
  return fields
}

/**
 * Removes [FIELD: ...] tags from text before sending to frontend.
 * Also removes COLLECTION_COMPLETE signal.
 * Also collapses excess blank lines left behind.
 * @param {string} text
 * @returns {string}
 */
function stripFieldTags(text) {
  return text
    .replace(/\[FIELD:[^\]]+\]/g, '')
    .replace(/COLLECTION_COMPLETE/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/**
 * Returns fields from requiredFields that are not yet in collectedFacts.
 * Skips optional fields if collectedFacts already has a value for them.
 * @param {string} authorityId
 * @param {object} collectedFacts
 * @returns {Array}
 */
function getRemainingFields(authorityId, collectedFacts) {
  const allFields = getRequiredFields(authorityId)
  return allFields.filter(field => {
    if (field.optional && collectedFacts[field.key] !== undefined) {
      return false
    }
    return collectedFacts[field.key] === undefined
  })
}

/**
 * Returns true if all required (non-optional) fields are collected.
 * @param {string} authorityId
 * @param {object} collectedFacts
 * @returns {boolean}
 */
function isCollectionComplete(authorityId, collectedFacts) {
  const allFields = getRequiredFields(authorityId)
  const requiredOnly = allFields.filter(f => !f.optional)
  return requiredOnly.every(f => collectedFacts[f.key] !== undefined)
}

/**
 * Returns last N messages from history to keep context lean.
 * @param {Array} messages
 * @param {number} maxMessages
 * @returns {Array}
 */
function trimHistory(messages, maxMessages = 10) {
  if (messages.length <= maxMessages) return messages
  return messages.slice(messages.length - maxMessages)
}

// ─── EXPRESS SETUP ────────────────────────────────────────────────────────────

const app = express()
app.use(cors())
app.use(express.json())
const PORT = process.env.PORT || 3001

// ─── ROUTE 1: GET /api/health ─────────────────────────────────────────────────

app.get('/api/health', async (req, res) => {
  const llmHealthy = await checkHealth()
  res.json({
    status: llmHealthy ? 'ok' : 'degraded',
    llm: llmHealthy ? 'reachable' : 'unreachable',
    message: llmHealthy
      ? 'Themis backend ready'
      : 'LLM server unreachable — is llama.cpp running?'
  })
})

// ─── ROUTE 2: POST /api/chat ──────────────────────────────────────────────────
//
// Request body:
//   messages:       Array   — full conversation: [{ role, content }]
//   state:          string  — INTAKE|CONFIRM|COLLECT|REVIEW
//   authorityId:    string|null
//   collectedFacts: object
//   country:        string|null
//   domain:         string|null
//
// Response body:
//   reply:          string
//   state:          string  — new state after this turn
//   authorityId:    string|null
//   collectedFacts: object
//   country:        string|null
//   domain:         string|null
//   authority:      object|null  — only on CONFIRM transition
//   readyToGenerate: boolean

app.post('/api/chat', async (req, res) => {
  const {
    messages = [],
    state = 'INTAKE',
    authorityId = null,
    collectedFacts = {},
    country = null,
    domain = null
  } = req.body

  try {

    // ── STATE: INTAKE ──────────────────────────────────────────────────────────
    if (state === 'INTAKE') {
      const systemPrompt = buildIntakePrompt()
      const history = trimHistory(messages, 10)

      const rawResponse = await callLLM(systemPrompt, history, {
        temperature: 0.4,
        maxTokens: 2048
      })

      // Handle empty response — model hit token limit during reasoning
      if (rawResponse === '__EMPTY_RESPONSE__') {
        return res.json({
          reply: "I'm here to help. Could you tell me a bit more — are you in India or the US, and is this about an online purchase or a flight?",
          state: 'INTAKE',
          authorityId: null,
          collectedFacts,
          country,
          domain,
          authority: null,
          readyToGenerate: false
        })
      }

      const classification = parseClassificationSignal(rawResponse)

      if (classification) {
        // Signal found — attempt to transition to CONFIRM
        const newAuthorityId = buildAuthorityId(
          classification.country,
          classification.domain
        )
        const authority = getAuthority(newAuthorityId)

        if (!authority || Object.keys(authority).length === 0) {
          // Authority not found or is an empty stub (US) — stay in INTAKE
          const cleanReply = rawResponse
            .replace(/CLASSIFICATION:.*$/m, '')
            .trim()

          return res.json({
            reply: cleanReply ||
              "I want to make sure I help you with the right system. " +
              "Could you confirm — are you in India or the US, and is this " +
              "about an online purchase or a flight?",
            state: 'INTAKE',
            authorityId: null,
            collectedFacts,
            country: null,
            domain: null,
            authority: null,
            readyToGenerate: false
          })
        }

        // Valid authority found — transition to CONFIRM
        const cleanReply = rawResponse
          .replace(/CLASSIFICATION:.*$/m, '')
          .trim()

        return res.json({
          reply: cleanReply,
          state: 'CONFIRM',
          authorityId: newAuthorityId,
          collectedFacts: {
            ...collectedFacts,
            company_name: classification.company
          },
          country: classification.country,
          domain: classification.domain,
          authority: {
            id: newAuthorityId,
            name: authority.display_name,
            portal_name: authority.portal_name,
            portal_url: authority.portal_url
          },
          readyToGenerate: false
        })
      }

      // No CLASSIFICATION signal yet — stay in INTAKE
      return res.json({
        reply: rawResponse,
        state: 'INTAKE',
        authorityId: null,
        collectedFacts,
        country,
        domain,
        authority: null,
        readyToGenerate: false
      })
    }

    // ── STATE: CONFIRM ─────────────────────────────────────────────────────────
    // User confirmed the authority — switch to collect prompt, get opening question
    if (state === 'CONFIRM') {
      const authority = getAuthority(authorityId)
      if (!authority) {
        return res.status(400).json({ error: `Unknown authority: ${authorityId}` })
      }

      const remainingFields = getRemainingFields(authorityId, collectedFacts)

      const systemPrompt = buildCollectPrompt(
        authority.display_name,
        remainingFields,
        collectedFacts
      )

      // Pass only the user's confirmation message as history
      const confirmMessage = messages[messages.length - 1]
      const history = confirmMessage ? [confirmMessage] : []

      const rawResponse = await callLLM(systemPrompt, history, {
        temperature: 0.3,
        maxTokens: 2048
      })

      // Extract any fields Gemma may have picked up from confirmation text
      const extractedFields = parseFieldTags(rawResponse)
      const updatedFacts = { ...collectedFacts, ...extractedFields }
      const cleanReply = stripFieldTags(rawResponse)

      const complete = rawResponse.includes('COLLECTION_COMPLETE') ||
        isCollectionComplete(authorityId, updatedFacts)

      return res.json({
        reply: cleanReply,
        state: complete ? 'REVIEW' : 'COLLECT',
        authorityId,
        collectedFacts: updatedFacts,
        country,
        domain,
        authority: null,
        readyToGenerate: complete
      })
    }

    // ── STATE: COLLECT ─────────────────────────────────────────────────────────
    if (state === 'COLLECT') {
      const authority = getAuthority(authorityId)
      if (!authority) {
        return res.status(400).json({ error: `Unknown authority: ${authorityId}` })
      }

      const remainingFields = getRemainingFields(authorityId, collectedFacts)

      const systemPrompt = buildCollectPrompt(
        authority.display_name,
        remainingFields,
        collectedFacts
      )

      const history = trimHistory(messages, 10)

      const rawResponse = await callLLM(systemPrompt, history, {
        temperature: 0.3,
        maxTokens: 2048
      })

      // Extract field tags from response
      const extractedFields = parseFieldTags(rawResponse)
      const updatedFacts = { ...collectedFacts, ...extractedFields }

      // Completion check: signal OR all required fields now present
      const signalComplete = rawResponse.includes('COLLECTION_COMPLETE')
      const factsComplete = isCollectionComplete(authorityId, updatedFacts)
      const complete = signalComplete || factsComplete

      // Strip tags and signal from user-facing reply
      const cleanReply = stripFieldTags(rawResponse)

      if (complete) {
        // Run issue classifier on the issue_type field answer
        const issueAnswer = updatedFacts.issue_type || ''
        const issueType = classifyIssue(domain, issueAnswer)
        const finalFacts = { ...updatedFacts, issue_type: issueType }

        return res.json({
          reply: cleanReply ||
            "I have all the information I need. Please review your details below.",
          state: 'REVIEW',
          authorityId,
          collectedFacts: finalFacts,
          country,
          domain,
          authority: null,
          readyToGenerate: true
        })
      }

      return res.json({
        reply: cleanReply,
        state: 'COLLECT',
        authorityId,
        collectedFacts: updatedFacts,
        country,
        domain,
        authority: null,
        readyToGenerate: false
      })
    }

    // ── STATE: REVIEW ──────────────────────────────────────────────────────────
    // User confirmed facts — signal frontend to call /api/generate
    if (state === 'REVIEW') {
      return res.json({
        reply: "Your complaint is ready to generate. Tap 'Generate Complaint' to create your documents.",
        state: 'GENERATE',
        authorityId,
        collectedFacts,
        country,
        domain,
        authority: null,
        readyToGenerate: true
      })
    }

    // Unknown state
    return res.status(400).json({
      error: `Unknown state: ${state}`,
      validStates: ['INTAKE', 'CONFIRM', 'COLLECT', 'REVIEW']
    })

  } catch (err) {
    console.error('[/api/chat] Error:', err.message)
    return res.status(500).json({
      error: 'Something went wrong processing your request.',
      detail: err.message
    })
  }
})

// ─── ROUTE 3: POST /api/generate ─────────────────────────────────────────────
//
// Request body:
//   authorityId:    string
//   collectedFacts: object
//   country:        string
//   domain:         string
//
// Response body:
//   portalDocument: string
//   emailDocument:  string
//   authorityName:  string
//   portalUrl:      string

app.post('/api/generate', async (req, res) => {
  const { authorityId, collectedFacts, country, domain } = req.body

  if (!authorityId || !collectedFacts) {
    return res.status(400).json({
      error: 'authorityId and collectedFacts are required'
    })
  }

  try {
    const authority = getAuthority(authorityId)
    if (!authority) {
      return res.status(400).json({ error: `Unknown authority: ${authorityId}` })
    }

    // issue_type must be in collectedFacts — set by classifier at end of COLLECT
    const issueType = collectedFacts.issue_type
    if (!issueType) {
      return res.status(400).json({ error: 'issue_type missing from collectedFacts' })
    }

    // Load rights data for this specific issue type
    const rights = getRights(country, domain.toUpperCase(), issueType)
    const sharedCtx = getSharedContext(country, domain.toUpperCase())

    if (!rights) {
      console.warn(
        `[/api/generate] No rights found for ${country}/${domain}/${issueType}. ` +
        `Proceeding without rights data.`
      )
    }

    // Build generate prompt — internally extracts only what Gemma needs
    const systemPrompt = buildGeneratePrompt(
      authority,
      collectedFacts,
      rights ?? {},
      sharedCtx ?? {}
    )

    // Fresh call — no conversation history for document generation
    const rawResponse = await callLLM(
      systemPrompt,
      [{ role: 'user', content: 'Generate the two complaint documents now.' }],
      {
        temperature: 0.2,
        maxTokens: 2048
      }
    )

    // Split on document delimiter
    const parts = rawResponse.split('---DOCUMENT2---')

    const portalDocument = parts[0]?.trim() ??
      'Portal document could not be generated. Please try again.'
    const emailDocument = parts[1]?.trim() ??
      'Email document could not be generated. Please try again.'

    // Generate rights briefing block
    let rightsBriefing = null
    try {
      const rightsPrompt = buildRightsPrompt(collectedFacts, rights ?? {}, sharedCtx ?? {})
      const rawBriefing = await callLLM(
        rightsPrompt,
        [{ role: 'user', content: 'Generate my rights briefing now.' }],
        {
          temperature: 0.5,
          maxTokens: 2048
        }
      )

      if (rawBriefing && rawBriefing !== '__EMPTY_RESPONSE__') {
        const sitIdx = rawBriefing.indexOf('SITUATION:')
        const rightsIdx = rawBriefing.indexOf('RIGHTS:')
        const nextIdx = rawBriefing.indexOf('NEXT STEPS:')

        if (sitIdx !== -1 && rightsIdx !== -1 && nextIdx !== -1) {
          const situation = rawBriefing.substring(sitIdx + 'SITUATION:'.length, rightsIdx).trim()
          const rightsText = rawBriefing.substring(rightsIdx + 'RIGHTS:'.length, nextIdx).trim()
          const nextSteps = rawBriefing.substring(nextIdx + 'NEXT STEPS:'.length).trim()

          rightsBriefing = {
            situation,
            rights: rightsText,
            nextSteps
          }
        } else {
          console.warn('[/api/generate] Rights briefing markers not found in LLM response.')
        }
      }
    } catch (briefingErr) {
      console.error('[/api/generate] Rights briefing generation failed:', briefingErr.message)
    }

    return res.json({
      portalDocument,
      emailDocument,
      authorityName: authority.display_name,
      portalUrl: authority.portal_url,
      rightsBriefing
    })

  } catch (err) {
    console.error('[/api/generate] Error:', err.message)
    return res.status(500).json({
      error: 'Document generation failed.',
      detail: err.message
    })
  }
})

// ─── SERVER START ─────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`Themis backend running on port ${PORT}`)
  console.log(`LLM endpoint: http://localhost:8080`)
  console.log(`Health check: http://localhost:${PORT}/api/health`)
})

export default app
