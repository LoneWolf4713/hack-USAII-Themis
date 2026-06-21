// frontend/src/components/ChatScreen.jsx
// The main conversation UI — handles INTAKE through REVIEW phases
// Uses Framer Motion for smooth animations
// Design: warm parchment, DM Sans/Serif, burnt sienna accent

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

// ── Animation Variants ─────────────────────────────────────────────

const messageVariants = {
  initial: { opacity: 0, y: 12, scale: 0.98 },
  animate: {
    opacity: 1, y: 0, scale: 1,
    transition: { type: 'spring', stiffness: 380, damping: 30 }
  },
  exit: { opacity: 0, scale: 0.96, transition: { duration: 0.12 } }
}

const cardVariants = {
  initial: { opacity: 0, y: 32, scale: 0.97 },
  animate: {
    opacity: 1, y: 0, scale: 1,
    transition: { type: 'spring', stiffness: 300, damping: 26, delay: 0.08 }
  },
  exit: { opacity: 0, y: -16, scale: 0.97, transition: { duration: 0.18 } }
}

const typingVariants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.15 } }
}

// ── Typing Indicator ───────────────────────────────────────────────

function TypingIndicator() {
  return (
    <motion.div
      className="message-row assistant"
      variants={typingVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <div className="typing-indicator">
        {[0, 1, 2].map(i => (
          <motion.div
            key={i}
            className="typing-dot"
            animate={{ opacity: [0.3, 1, 0.3], y: [0, -4, 0] }}
            transition={{
              duration: 1.2,
              repeat: Infinity,
              delay: i * 0.2,
              ease: 'easeInOut'
            }}
          />
        ))}
      </div>
    </motion.div>
  )
}

// ── Message Bubble ─────────────────────────────────────────────────

function MessageBubble({ message }) {
  return (
    <motion.div
      className={`message-row ${message.role}`}
      variants={messageVariants}
      initial="initial"
      animate="animate"
      layout
    >
      <div className={`message-bubble ${message.role}`}>
        {message.content}
      </div>
    </motion.div>
  )
}

// ── Authority Confirm Card ─────────────────────────────────────────

function ConfirmCard({ authority, onConfirm, onReject, disabled }) {
  return (
    <motion.div
      className="message-row assistant"
      variants={cardVariants}
      initial="initial"
      animate="animate"
    >
      <div className="confirm-card">
        <div className="confirm-card-label">Filing with</div>
        <div className="confirm-card-authority">{authority.name}</div>
        <div className="confirm-card-portal">{authority.portal_name}</div>
        <div className="confirm-card-actions">
          <button
            className="btn-primary"
            onClick={onConfirm}
            disabled={disabled}
          >
            Yes, that's right
          </button>
          <button
            className="btn-secondary"
            onClick={onReject}
            disabled={disabled}
          >
            Not quite
          </button>
        </div>
      </div>
    </motion.div>
  )
}

// ── Review Card ────────────────────────────────────────────────────

function ReviewCard({ facts, onConfirm, disabled }) {
  // Format fact key for display
  const formatKey = (key) =>
    key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())

  // Filter out issue_type internals and empty values
  const displayFacts = Object.entries(facts).filter(
    ([k, v]) => v && v !== 'not provided' && k !== 'issue_type'
  )

  return (
    <motion.div
      className="message-row assistant"
      variants={cardVariants}
      initial="initial"
      animate="animate"
    >
      <div className="review-card" style={{ maxWidth: '100%' }}>
        <div className="review-card-label">Review your details</div>
        <div className="review-fact-list">
          {displayFacts.map(([key, value]) => (
            <div key={key} className="review-fact-row">
              <span className="review-fact-key">{formatKey(key)}</span>
              <span className="review-fact-value">{String(value)}</span>
            </div>
          ))}
        </div>
        <button
          className="btn-generate"
          onClick={onConfirm}
          disabled={disabled}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
          </svg>
          Generate my complaint
        </button>
      </div>
    </motion.div>
  )
}

// ── Generating Screen ──────────────────────────────────────────────

function GeneratingScreen() {
  return (
    <motion.div
      className="generating-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="generating-dots">
        {[0, 1, 2].map(i => (
          <motion.div
            key={i}
            className="generating-dot"
            animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
            transition={{
              duration: 1.4,
              repeat: Infinity,
              delay: i * 0.2,
              ease: 'easeInOut'
            }}
          />
        ))}
      </div>
      <div className="generating-title">Preparing your complaint</div>
      <div className="generating-subtitle">
        Reviewing your rights under Indian consumer law
        and drafting your documents...
      </div>
    </motion.div>
  )
}

// ── Input Bar ──────────────────────────────────────────────────────

function InputBar({ onSend, disabled, placeholder }) {
  const [text, setText] = useState('')
  const textareaRef = useRef(null)

  const handleSend = () => {
    if (!text.trim() || disabled) return
    onSend(text.trim())
    setText('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleInput = (e) => {
    setText(e.target.value)
    // Auto-resize textarea
    const el = textareaRef.current
    if (el) {
      el.style.height = 'auto'
      el.style.height = Math.min(el.scrollHeight, 120) + 'px'
    }
  }

  return (
    <div className="input-bar">
      <textarea
        ref={textareaRef}
        className="input-field"
        value={text}
        onChange={handleInput}
        onKeyDown={handleKeyDown}
        placeholder={placeholder || 'Tell me what happened...'}
        disabled={disabled}
        rows={1}
      />
      <button
        className="send-btn"
        onClick={handleSend}
        disabled={disabled || !text.trim()}
        aria-label="Send message"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
          stroke="white" strokeWidth="2.5" strokeLinecap="round"
          strokeLinejoin="round">
          <line x1="22" y1="2" x2="11" y2="13"/>
          <polygon points="22 2 15 22 11 13 2 9 22 2"/>
        </svg>
      </button>
    </div>
  )
}

// ── Main ChatScreen ────────────────────────────────────────────────

export default function ChatScreen({
  complaint,
  sendMessage,
  confirmAuthority,
  rejectAuthority,
  confirmFacts
}) {
  const {
    phase,
    messages,
    authority,
    collectedFacts,
    isLoading
  } = complaint

  const messageListRef = useRef(null)

  // Scroll to bottom when messages change
  useEffect(() => {
    const el = messageListRef.current
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
    }
  }, [messages, isLoading])

  // Welcome message — shown when no messages yet
  const welcomeMessage = {
    role: 'assistant',
    content: 'Hello. I\'m here to help you file a consumer complaint. Tell me what happened — don\'t worry about the details yet, just describe your situation in your own words.'
  }

  const allMessages = messages.length === 0
    ? [welcomeMessage]
    : messages

  // Determine input state
  const inputDisabled = isLoading ||
    phase === 'CONFIRM' ||
    phase === 'REVIEW' ||
    phase === 'GENERATING'

  const getPlaceholder = () => {
    if (phase === 'COLLECT') return 'Type your answer...'
    if (phase === 'CONFIRM') return 'Use the buttons above...'
    if (phase === 'REVIEW') return 'Review and confirm above...'
    return 'Tell me what happened...'
  }

  if (phase === 'GENERATING') {
    return <GeneratingScreen />
  }

  return (
    <>
      {/* Message List */}
      <div className="message-list" ref={messageListRef}>
        <AnimatePresence initial={false}>
          {allMessages.map((msg, i) => (
            <MessageBubble key={i} message={msg} />
          ))}

          {/* Typing indicator */}
          {isLoading && phase !== 'GENERATING' && (
            <TypingIndicator key="typing" />
          )}

          {/* Authority confirm card */}
          {phase === 'CONFIRM' && authority && !isLoading && (
            <ConfirmCard
              key="confirm-card"
              authority={authority}
              onConfirm={confirmAuthority}
              onReject={rejectAuthority}
              disabled={isLoading}
            />
          )}

          {/* Review card */}
          {phase === 'REVIEW' && !isLoading && (
            <ReviewCard
              key="review-card"
              facts={collectedFacts}
              onConfirm={confirmFacts}
              disabled={isLoading}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Input Bar */}
      <InputBar
        onSend={sendMessage}
        disabled={inputDisabled}
        placeholder={getPlaceholder()}
      />
    </>
  )
}
