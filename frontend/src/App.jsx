import { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useComplaint } from './hooks/useComplaint.js'
import WelcomeScreen from './components/WelcomeScreen.jsx'
import ChatScreen from './components/ChatScreen.jsx'
import DocumentScreen from './components/DocumentScreen.jsx'
import RightsScreen from './components/RightsScreen.jsx'

const ShoppingBagIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
    <line x1="3" y1="6" x2="21" y2="6"/>
    <path d="M16 10a4 4 0 0 1-8 0"/>
  </svg>
)

const PlaneIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3.5c-.5-.5-2.5 0-4 1.5L13.5 8.5L5.3 6.7c-.9-.2-1.7.3-1.8 1.2c-.1.5.1 1 .5 1.3L9 13l-3.5 3.5L3 16v3l3-1.5L9.5 14l3.8 5c.4.4.9.6 1.4.5c.8-.1 1.3-.9 1.1-1.8z"/>
  </svg>
)

const ShieldIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
)

const LockIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
  </svg>
)

const SparklesIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3l1.912 5.886h6.188l-5.006 3.638 1.912 5.886-5.006-3.638-5.006 3.638 1.912-5.886-5.006-3.638h6.188z"/>
  </svg>
)

function SplashScreen({ onComplete }) {
  console.log('SPLASH RENDERING')

  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete()
    }, 3200)
    return () => clearTimeout(timer)
  }, [onComplete])

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100vw',
        height: '100vh',
        background: '#050507',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '16px'
      }}
    >
      {/* Letters container */}
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        {['T','H','E','M','I','S'].map((letter, i) => (
          <motion.span
            key={i}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.08 }}
            style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: '64px',
              fontWeight: 700,
              color: '#ffffff',
              letterSpacing: '0.2em',
              display: 'inline-block',
              marginRight: i === 5 ? '-0.2em' : '0'
            }}
          >
            {letter}
          </motion.span>
        ))}
      </div>

      {/* Line */}
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: 60 }}
        transition={{ delay: 0.8, duration: 0.6 }}
        style={{
          height: '1px',
          background: '#3B82F6'
        }}
      />

      {/* Subtitle */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4 }}
        style={{
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontSize: '12px',
          color: 'rgba(255,255,255,0.5)',
          letterSpacing: '0.15em',
          textTransform: 'uppercase',
          textAlign: 'center',
          margin: 0
        }}
      >
        CONSUMER RIGHTS ASSISTANT
      </motion.p>
    </div>
  )
}

export default function App() {
  const [splashDone, setSplashDone] = useState(() => {
    if (typeof window !== 'undefined') {
      const hasReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (hasReducedMotion) return true
      return sessionStorage.getItem('themis_splash') === 'true'
    }
    return false
  })

  console.log('splashDone starting/current value:', sessionStorage.getItem('themis_splash') === 'true')

  const [hasStarted, setHasStarted] = useState(false)

  const {
    complaint,
    sendMessage,
    confirmAuthority,
    rejectAuthority,
    confirmFacts,
    proceedToDocuments,
    reset
  } = useComplaint()

  const { phase, isLoading, documents } = complaint
  const isDocumentPhase = phase === 'GENERATE'
  const isThinking = isLoading

  const handleReset = () => {
    reset()
    setHasStarted(false)
  }

  if (!splashDone) {
    return (
      <SplashScreen
        onComplete={() => {
          sessionStorage.setItem('themis_splash', 'true')
          setSplashDone(true)
        }}
      />
    )
  }

  // Mutually exclusive halo classes, prioritizing thinking
  let haloClass = ''
  if (isThinking) {
    haloClass = 'is-thinking'
  } else if (!hasStarted) {
    haloClass = 'is-welcome'
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="desktop-layout"
    >
      {/* LEFT SIDEBAR */}
      <motion.div
        className="sidebar sidebar-left"
        animate={{
          opacity: hasStarted ? 0.12 : 1,
          filter: hasStarted ? 'blur(2px)' : 'blur(0px)'
        }}
        transition={{ duration: 0.7, ease: 'easeInOut' }}
      >
        {/* Section 1 — Product identity */}
        <div className="sidebar-section">
          <div className="sidebar-eyebrow">THEMIS</div>
          <h2 className="sidebar-title">
            Consumer Rights.<br />Simplified.
          </h2>
          <div className="sidebar-divider" />
        </div>

        {/* Section 2 — Portal integrations */}
        <div className="sidebar-section">
          <div className="sidebar-eyebrow">INTEGRATED PORTALS</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="portal-row">
              <div className="portal-row-icon"><ShoppingBagIcon /></div>
              <div className="portal-row-info">
                <span className="portal-row-name">NCH</span>
                <span className="portal-row-desc">Ecommerce & Products</span>
              </div>
            </div>
            <div className="portal-row">
              <div className="portal-row-icon"><PlaneIcon /></div>
              <div className="portal-row-info">
                <span className="portal-row-name">DGCA AirSewa</span>
                <span className="portal-row-desc">Airlines & Flights</span>
              </div>
            </div>
            <div className="portal-row">
              <div className="portal-row-icon"><ShieldIcon /></div>
              <div className="portal-row-info">
                <span className="portal-row-name">IRDAI Bima Bharosa</span>
                <span className="portal-row-desc">Insurance Claims</span>
              </div>
            </div>
          </div>
        </div>

        {/* Section 3 — Privacy badge */}
        <div className="sidebar-section" style={{ marginTop: 'auto' }}>
          <div className="privacy-badge">
            <LockIcon />
            <span>Local First. Privacy Guaranteed.</span>
          </div>
          <p className="privacy-badge-sub">Your data never leaves your device.</p>
        </div>

        {/* Section 4 — Gemma badge at bottom */}
        <div className="gemma-badge-row">
          <SparklesIcon />
          <span>Powered by Gemma 4</span>
        </div>
      </motion.div>

      {/* PHONE (halo-wrap wrapper) */}
      <motion.div
        className={`halo-wrap ${haloClass}`}
        style={{ flexShrink: 0, width: '480px', maxWidth: '480px' }}
        animate={{ scale: hasStarted ? 1.02 : 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      >
        <div className={`app-shell ${isThinking ? 'is-thinking' : ''}`}>
          {/* Ambient orbs */}
          <div className="orb-blue" />
          <div className="orb-blue-sm" />

          <AnimatePresence mode="wait">
            {/* ── WELCOME ── */}
            {!hasStarted && (
              <motion.div
                key="welcome"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  flex: 1,
                  overflow: 'hidden',
                  minHeight: 0
                }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <WelcomeScreen onBegin={() => setHasStarted(true)} />
              </motion.div>
            )}

            {/* ── CHAT ── */}
            {hasStarted && !isDocumentPhase && phase !== 'RIGHTS' && (
              <motion.div
                key="chat"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  flex: 1,
                  overflow: 'hidden',
                  minHeight: 0
                }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
              >
                <header className="chat-header">
                  <div className="chat-header-wordmark">
                    The<span>mis</span>
                  </div>
                  <div className="chat-header-status">
                    <div className="thinking-indicator-dot" />
                    <span>
                      {isThinking ? 'Thinking...' : 'Consumer Rights Assistant'}
                    </span>
                  </div>
                </header>
                <ChatScreen
                  complaint={complaint}
                  sendMessage={sendMessage}
                  confirmAuthority={confirmAuthority}
                  rejectAuthority={rejectAuthority}
                  confirmFacts={confirmFacts}
                />
              </motion.div>
            )}

            {/* ── RIGHTS BRIEFING ── */}
            {hasStarted && phase === 'RIGHTS' && (
              <motion.div
                key="rights"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  flex: 1,
                  overflow: 'hidden',
                  minHeight: 0
                }}
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={{ type: 'spring', stiffness: 280, damping: 30 }}
              >
                <RightsScreen
                  rightsBriefing={complaint.rightsBriefing}
                  complaint={complaint}
                  onProceed={proceedToDocuments}
                />
              </motion.div>
            )}

            {/* ── DOCUMENTS ── */}
            {hasStarted && isDocumentPhase && (
              <motion.div
                key="documents"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  flex: 1,
                  overflow: 'hidden',
                  minHeight: 0
                }}
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 280, damping: 30 }}
              >
                <DocumentScreen
                  documents={documents}
                  onReset={handleReset}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* RIGHT SIDEBAR */}
      <motion.div
        className="sidebar sidebar-right"
        animate={{
          opacity: hasStarted ? 0.12 : 1,
          filter: hasStarted ? 'blur(2px)' : 'blur(0px)'
        }}
        transition={{ duration: 0.7, ease: 'easeInOut' }}
      >
        {/* Section 1 — The problem statement */}
        <div className="sidebar-section">
          <div className="sidebar-eyebrow">THE PROBLEM</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="problem-statement">
              <div className="problem-statement-bar" />
              <div className="problem-statement-text">
                Millions of valid complaints. Filed nowhere.
              </div>
            </div>
            <div className="problem-statement">
              <div className="problem-statement-bar" />
              <div className="problem-statement-text">
                Knowing your rights and exercising them are two different things.
              </div>
            </div>
            <div className="problem-statement">
              <div className="problem-statement-bar" />
              <div className="problem-statement-text">
                The portals exist. The process is invisible.
              </div>
            </div>
          </div>
          <div className="sidebar-divider" style={{ margin: '16px 0' }} />
        </div>

        {/* Section 2 — The solution */}
        <div className="sidebar-section">
          <div className="sidebar-eyebrow">WHAT WE DO</div>
          <p className="sidebar-text">
            Themis turns your complaint into a legally grounded document, routed to the exact authority that handles it, citing the specific section of Indian law that applies to you.
          </p>
        </div>

        {/* Section 3 — Three stat-style callouts */}
        <div className="sidebar-section" style={{ marginTop: 'auto', marginBottom: '24px' }}>
          <div className="stat-row">
            <div className="stat-item">
              <span className="stat-number">3</span>
              <span className="stat-label">AUTHORITIES<br />INTEGRATED</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">100%</span>
              <span className="stat-label">LOCAL AI<br />PROCESSING</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">0</span>
              <span className="stat-label">DATA SENT<br />TO SERVERS</span>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
