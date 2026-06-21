// frontend/src/components/DocumentScreen.jsx
// The document output screen — slides up over chat when documents are ready
// Two tabs: portal guide and email letter
// Design: premium legal document feel, Lora serif for the letter body

import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

// ── Tab definitions ────────────────────────────────────────────────

const TABS = [
  { id: 'portal', label: 'File Online' },
  { id: 'email', label: 'Email Company' }
]

// ── Copy button with success state ────────────────────────────────

function CopyButton({ text, label = 'Copy' }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback for older mobile browsers
      const el = document.createElement('textarea')
      el.value = text
      el.style.position = 'fixed'
      el.style.opacity = '0'
      document.body.appendChild(el)
      el.focus()
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <motion.button
      className="copy-btn"
      onClick={handleCopy}
      whileTap={{ scale: 0.96 }}
    >
      <AnimatePresence mode="wait">
        {copied ? (
          <motion.span
            key="copied"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            style={{ display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            Copied
          </motion.span>
        ) : (
          <motion.span
            key="copy"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            style={{ display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
            </svg>
            {label}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  )
}

// ── Parsing Logic ──────────────────────────────────────────────────

function isSectionLabel(line) {
  const trimmed = line.trim()
  if (!trimmed) return false
  if (trimmed.length >= 60) return false
  // Must be uppercase
  if (trimmed !== trimmed.toUpperCase()) return false
  // No punctuation at end except colon
  if (!/[A-Z0-9\s:]$/.test(trimmed)) return false
  // Only letters, digits, spaces, hyphens, slashes, and colons
  return /^[A-Z0-9\s\-\/]+:?$/.test(trimmed)
}

function parseDocument(text) {
  if (!text) return []

  // Filter out hardcoded DOCUMENT 1 and DOCUMENT 2 labels
  const lines = text
    .split('\n')
    .filter(line => {
      const trimmed = line.trim()
      return !trimmed.startsWith('DOCUMENT 1') && !trimmed.startsWith('DOCUMENT 2')
    })

  const rawBlocks = []
  let currentMode = 'normal' // 'normal' | 'paste'
  let currentPasteBlock = null

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const trimmed = line.trim()

    if (isSectionLabel(line)) {
      if (trimmed === 'PASTE THIS' || trimmed === 'PASTE THIS:') {
        currentMode = 'paste'
        currentPasteBlock = { type: 'paste-block', content: [] }
        rawBlocks.push(currentPasteBlock)
      } else {
        currentMode = 'normal'
        rawBlocks.push({ type: 'section-label', content: trimmed })
      }
      continue
    }

    if (currentMode === 'paste') {
      const isStepLine = /^\d+\.\s*(.*)/.test(trimmed)
      if (isStepLine) {
        currentMode = 'normal'
      } else {
        currentPasteBlock.content.push(line)
        continue
      }
    }

    if (!trimmed) {
      rawBlocks.push({ type: 'spacer', content: '' })
      continue
    }

    const stepMatch = trimmed.match(/^(\d+)\.\s*(.*)/)
    if (stepMatch) {
      rawBlocks.push({ type: 'step', number: parseInt(stepMatch[1], 10), content: stepMatch[2].trim() })
      continue
    }

    if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('www.')) {
      rawBlocks.push({ type: 'url', content: trimmed })
      continue
    }

    rawBlocks.push({ type: 'paragraph', content: trimmed })
  }

  // Post-processing to group consecutive steps and join paste lines
  const blocks = []
  let currentStepList = null

  for (const block of rawBlocks) {
    if (block.type === 'step') {
      if (!currentStepList) {
        currentStepList = { type: 'step-list', content: [] }
        blocks.push(currentStepList)
      }
      currentStepList.content.push({ number: block.number, text: block.content })
    } else {
      currentStepList = null
      if (block.type === 'paste-block' && Array.isArray(block.content)) {
        block.content = block.content.join('\n').trim()
      }
      blocks.push(block)
    }
  }

  return blocks
}

// ── Block-level rendering components ───────────────────────────────

function PasteBlock({ content }) {
  return (
    <div
      style={{
        background: 'rgba(37, 99, 235, 0.08)',
        border: '1px solid rgba(37, 99, 235, 0.2)',
        borderRadius: '14px',
        padding: '16px',
        margin: '14px 0',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
      }}
    >
      <div
        style={{
          fontSize: '10px',
          fontWeight: 600,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: '#3B82F6',
          display: 'flex',
          alignItems: 'center',
          gap: '6px'
        }}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
          <rect x="8" y="2" width="8" height="4" rx="1" ry="1"/>
        </svg>
        PASTE INTO PORTAL
      </div>
      <div
        style={{
          fontSize: '13px',
          color: 'rgba(255, 255, 255, 0.85)',
          lineHeight: 1.65,
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word'
        }}
      >
        {content}
      </div>
      <CopyButton text={content} label="Copy narrative" />
    </div>
  )
}

function ParsedDocumentRenderer({ text }) {
  const blocks = parseDocument(text)
  const firstSectionLabelIdx = blocks.findIndex(b => b.type === 'section-label')

  return (
    <div className="doc-body-text">
      {blocks.map((block, idx) => {
        switch (block.type) {
          case 'section-label':
            return (
              <div
                key={idx}
                style={{
                  fontSize: '10px',
                  fontWeight: 600,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: '#3B82F6',
                  marginTop: idx === firstSectionLabelIdx ? '0px' : '20px',
                  marginBottom: '6px'
                }}
              >
                {block.content}
              </div>
            )
          case 'step-list':
            return (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '10px', margin: '8px 0' }}>
                {block.content.map((step, sIdx) => (
                  <div key={sIdx} style={{ display: 'flex', flexDirection: 'row', gap: '12px', alignItems: 'flex-start' }}>
                    <div
                      style={{
                        width: '24px',
                        height: '24px',
                        backgroundColor: '#2563EB',
                        color: 'white',
                        fontSize: '11px',
                        fontWeight: 600,
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}
                    >
                      {step.number}
                    </div>
                    <div
                      style={{
                        fontSize: '13.5px',
                        color: 'rgba(255, 255, 255, 0.82)',
                        lineHeight: 1.5
                      }}
                    >
                      {step.text}
                    </div>
                  </div>
                ))}
              </div>
            )
          case 'paste-block':
            return <PasteBlock key={idx} content={block.content} />
          case 'url':
            return (
              <div key={idx} style={{ margin: '8px 0' }}>
                <a
                  href={block.content.startsWith('http') ? block.content : `https://${block.content}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    fontSize: '12px',
                    color: 'rgba(255, 255, 255, 0.35)',
                    fontFamily: 'monospace',
                    padding: '6px 10px',
                    background: 'rgba(255, 255, 255, 0.04)',
                    borderRadius: '6px',
                    display: 'inline-block',
                    textDecoration: 'none',
                    wordBreak: 'break-all'
                  }}
                >
                  {block.content}
                </a>
              </div>
            )
          case 'paragraph':
            return (
              <p
                key={idx}
                style={{
                  fontSize: '13.5px',
                  color: 'rgba(255, 255, 255, 0.72)',
                  lineHeight: 1.65,
                  margin: '8px 0'
                }}
              >
                {block.content}
              </p>
            )
          case 'spacer':
            return <div key={idx} style={{ height: '8px' }} />
          default:
            return null
        }
      })}
    </div>
  )
}

// ── Portal Tab ─────────────────────────────────────────────────────
// Renders the step-by-step portal filing guide
// Highlights the paste-ready narrative in a distinct block

function PortalTab({ document, portalUrl, authorityName }) {
  if (!document) return null

  return (
    <div className="tab-content">
      {/* Portal link button */}
      <a
        href={portalUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="portal-link-btn"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
          <polyline points="15 3 21 3 21 9"/>
          <line x1="10" y1="14" x2="21" y2="3"/>
        </svg>
        Open {authorityName} portal
      </a>

      <ParsedDocumentRenderer text={document} />
    </div>
  )
}

// ── Email Tab ──────────────────────────────────────────────────────
// Renders the formal complaint letter in Lora serif
// Looks like an actual letter, not a chat message

function EmailTab({ document }) {
  if (!document) return null

  // Clean up markdown bold markers if present, and filter out hardcoded DOCUMENT labels
  const cleanDocument = document
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .split('\n')
    .filter(line => !line.trim().startsWith('DOCUMENT 2'))
    .join('\n')
    .trim()

  return (
    <div className="tab-content">
      {/* Copy full letter button */}
      <CopyButton text={cleanDocument} label="Copy full letter" />

      {/* Letter rendered in serif card */}
      <div
        style={{
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.07)',
          borderRadius: '14px',
          padding: '20px 18px'
        }}
      >
        {cleanDocument.split('\n').map((line, i) => {
          const trimmed = line.trim()

          if (!trimmed) {
            return <div key={i} style={{ height: '14px' }} />
          }

          // Subject line — bold treatment, slightly brighter
          if (trimmed.toLowerCase().startsWith('subject:')) {
            return (
              <p
                key={i}
                style={{
                  fontFamily: "'Lora', Georgia, serif",
                  fontSize: '14px',
                  fontWeight: 600,
                  color: 'rgba(255, 255, 255, 0.95)',
                  lineHeight: 1.75,
                  marginBottom: '10px'
                }}
              >
                {trimmed}
              </p>
            )
          }

          // Salutation
          if (
            trimmed.toLowerCase().startsWith('to the') ||
            trimmed.toLowerCase().startsWith('dear')
          ) {
            return (
              <p
                key={i}
                style={{
                  fontFamily: "'Lora', Georgia, serif",
                  fontSize: '14px',
                  fontStyle: 'italic',
                  color: 'rgba(255, 255, 255, 0.72)',
                  lineHeight: 1.75,
                  marginBottom: '10px'
                }}
              >
                {trimmed}
              </p>
            )
          }

          // Regular paragraph
          return (
            <p
              key={i}
              style={{
                fontFamily: "'Lora', Georgia, serif",
                fontSize: '14px',
                lineHeight: 1.75,
                color: 'rgba(255, 255, 255, 0.72)',
                marginBottom: '12px'
              }}
            >
              {trimmed}
            </p>
          )
        })}
      </div>
    </div>
  )
}

// ── Main DocumentScreen ────────────────────────────────────────────

export default function DocumentScreen({ documents, onReset }) {
  const [activeTab, setActiveTab] = useState('portal')
  const scrollRef = useRef(null)

  const { portalDocument, emailDocument, authorityName, portalUrl } =
    documents ?? {}

  const handleTabChange = (tabId) => {
    setActiveTab(tabId)
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <div className="doc-screen">

      {/* Document screen header */}
      <div className="doc-header">
        <div className="doc-header-top">
          <div className="doc-header-title">Your complaint is ready</div>
          <div className="doc-header-subtitle">
            Filed with {authorityName}
          </div>
        </div>

        {/* Tabs */}
        <div className="doc-tabs">
          {TABS.map(tab => (
            <button
              key={tab.id}
              className={`doc-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => handleTabChange(tab.id)}
            >
              {tab.label}
              {activeTab === tab.id && (
                <motion.div
                  className="doc-tab-indicator"
                  layoutId="tab-indicator"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div className="doc-body" ref={scrollRef}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: activeTab === 'portal' ? -12 : 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: activeTab === 'portal' ? 12 : -12 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
          >
            {activeTab === 'portal' ? (
              <PortalTab
                document={portalDocument}
                portalUrl={portalUrl}
                authorityName={authorityName}
              />
            ) : (
              <EmailTab document={emailDocument} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Footer */}
      <div className="doc-footer">
        <p className="doc-disclaimer">
          This information supports your complaint. It is not legal advice.
        </p>
        <button className="btn-new-complaint" onClick={onReset}>
          Start a new complaint
        </button>
      </div>

    </div>
  )
}
