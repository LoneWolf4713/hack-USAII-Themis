// backend/prompts/generate.js
// Builds the system prompt for GENERATE phase
// Gemma's role: complaint document generator
// Output: two documents separated by ---DOCUMENT2---
// CRITICAL: never invent facts or law references
// CRITICAL: AirSewa grievance description must be under 1024 characters

/**
 * Extract only what Gemma needs from authority config
 * Keeps context lean — do not pass full authority object
 * @param {object} authority - full authority config entry
 * @returns {object} lean authority data
 */
function extractAuthorityContext(authority) {
  return {
    authority_name: authority.authority_name ?? authority.display_name,
    portal_name: authority.portal_name,
    portal_url: authority.portal_url,
    portal_steps: authority.portal_steps ?? [],
    grievance_law: authority.grievance_law,
    portal_auth_note: authority.portal_auth_note ?? null,
    max_chars: authority.grievance_description_max_chars ?? null
  }
}

/**
 * Extract only what Gemma needs from rights object
 * Keeps context lean — do not pass full rights object
 * @param {object} rights - full rights entry for specific issue type
 * @param {object} sharedContext - shared context for the domain
 * @returns {object} lean rights data
 */
function extractRightsContext(rights, sharedContext) {
  return {
    governing_law: sharedContext?.governing_law ?? '',
    entitlements: (rights?.entitlements ?? []).map(e => ({
      condition: e.condition,
      relief: e.relief,
      section: e.section
    })),
    strong_phrases: rights?.strong_phrases ?? [],
    what_you_must_prove: rights?.what_you_must_prove ?? [],
    time_limit: sharedContext?.time_limit?.period ??
                rights?.time_limit ?? '',
    escalation_step1: sharedContext?.escalation_path?.[0] ?? null,
    escalation_step2: sharedContext?.escalation_path?.[1] ?? null
  }
}

/**
 * Build the generate system prompt
 * @param {object} authority - full authority config (will be extracted internally)
 * @param {object} facts - all collected facts as key:value object
 * @param {object} rights - full rights object for the issue type
 * @param {object} sharedContext - shared domain context from rights-database
 * @returns {string} system prompt for generate phase
 */
function buildGeneratePrompt(authority, facts, rights, sharedContext) {
  const auth = extractAuthorityContext(authority)
  const rightsCtx = extractRightsContext(rights, sharedContext)

  // Format facts as clean key: value list
  const factsText = Object.entries(facts)
    .filter(([, v]) => v && v !== 'not provided')
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n')

  // Format entitlements
  const entitlementsText = rightsCtx.entitlements
    .map(e => `- ${e.condition}: ${e.relief} [${e.section}]`)
    .join('\n')

  // Format strong phrases
  const strongPhrasesText = rightsCtx.strong_phrases
    .map(p => `- "${p}"`)
    .join('\n')

  // Format portal steps (numbered)
  const portalStepsText = auth.portal_steps
    .slice(0, 15)
    .map((s, i) => `${i + 1}. ${s}`)
    .join('\n')

  // Character limit notice for AirSewa
  const charLimitNotice = auth.max_chars
    ? `\nCRITICAL: The grievance description in Document 1 MUST be under ${auth.max_chars} characters. Count carefully.`
    : ''

  return `You are a consumer rights document specialist. Generate two complaint 
documents using ONLY the information provided below.

STRICT RULES:
- Output plain text only. No markdown syntax whatsoever.
- Do not use asterisks for bold, hashes for headers, or dashes for bullet points.
- Use blank lines between sections for visual separation.
- Use ALL CAPS for section labels instead of markdown headers. Example: "WHAT TO DO NEXT" not "## What To Do Next"
- Use numbered lines (1. 2. 3.) for steps, not dashes.
- Use ONLY the facts listed under COLLECTED FACTS. Do not invent any details.
- Use ONLY the law references listed under LEGAL BASIS. Do not invent any sections.
- Include the STRONG PHRASES verbatim — copy them exactly, do not paraphrase.
- Write in clear, formal English.
- Do not add disclaimers or suggest consulting a lawyer inside the documents.${charLimitNotice}

━━━ COLLECTED FACTS ━━━
${factsText}

━━━ FILING WITH ━━━
Authority: ${auth.authority_name}
Portal: ${auth.portal_name}
Portal URL: ${auth.portal_url}
${auth.portal_auth_note ? `Note: ${auth.portal_auth_note}` : ''}

━━━ LEGAL BASIS ━━━
Governing law: ${rightsCtx.governing_law}
Time limit: ${rightsCtx.time_limit}

Entitlements:
${entitlementsText}

Strong phrases to include verbatim:
${strongPhrasesText}

━━━ PORTAL STEPS ━━━
${portalStepsText}

━━━ OUTPUT FORMAT ━━━
Write Document 1 first, then write exactly "---DOCUMENT2---" on its own line,
then write Document 2. Nothing else before, between, or after.

DOCUMENT 1 — PORTAL SUBMISSION GUIDE
Format as a plain text step-by-step guide with sections separated by blank lines, labels in ALL CAPS, and steps numbered. No markdown syntax whatsoever. Show:
1. Link to portal
2. ${auth.portal_auth_note ? 'Login requirement\n3. ' : ''}Each step the user must complete (using numbered steps, not dashes)
3. For the main text/narrative field: write the exact text to paste, clearly labeled in ALL CAPS: "PASTE THIS" (no markdown)
4. List of supporting documents to upload as a numbered list

DOCUMENT 2 — EMAIL COMPLAINT LETTER
Format as a plain text formal letter with sections separated by blank lines, labels in ALL CAPS. No markdown syntax whatsoever. Include:
1. SUBJECT: Subject line (in all caps, no markdown)
2. Salutation to Grievance Officer / Nodal Officer
3. Factual account of what happened (using collected facts only, separated by blank lines)
4. Legal basis paragraph (using strong phrases verbatim, no markdown)
5. Specific demand with deadline of 14 days
6. Statement that complaint is also being filed with ${auth.authority_name}
7. Professional closing

Write Document 1 now, then ---DOCUMENT2---, then Document 2.`
}

export { buildGeneratePrompt, extractAuthorityContext, extractRightsContext }
