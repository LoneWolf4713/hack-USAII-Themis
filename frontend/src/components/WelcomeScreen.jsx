// frontend/src/components/WelcomeScreen.jsx
// First screen the user sees — explains the app, shows the glow,
// has a single CTA to begin. Framer Motion entrance animation.
// Styled to receive the slower, ambient welcome halo glow on entry.
// Integrated with the cinematic entry sequence (SplashScreen).

import { motion } from 'framer-motion'

const features = [
  {
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
        <line x1="16" y1="13" x2="8" y2="13"/>
        <line x1="16" y1="17" x2="8" y2="17"/>
      </svg>
    ),
    text: 'Generates a ready-to-file complaint document'
  },
  {
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
        <polyline points="22,6 12,13 2,6"/>
      </svg>
    ),
    text: "Drafts a formal email to the company's grievance officer"
  },
  {
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <circle cx="12" cy="12" r="10"/>
        <line x1="12" y1="8" x2="12" y2="12"/>
        <line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>
    ),
    text: 'Cites the exact consumer rights law that applies to your case'
  }
]

export default function WelcomeScreen({ onBegin }) {
  return (
    <div className="welcome-screen">

      {/* Logo mark */}
      <motion.div
        className="welcome-logo"
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
        <div className="welcome-logo-icon">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none"
            stroke="white" strokeWidth="1.8" strokeLinecap="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
        </div>
      </motion.div>

      {/* Headline */}
      <motion.div
        className="welcome-headline"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.15, ease: 'easeOut' }}
      >
        <h1 className="welcome-title">
          Know your rights.<br />
          <span>File with confidence.</span>
        </h1>
        <p className="welcome-subtitle">
          Describe what happened. Themis will identify
          the right authority, reference the exact law,
          and generate your complaint — ready to submit.
        </p>
      </motion.div>

      {/* Feature list */}
      <motion.div
        className="welcome-features"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.28, ease: 'easeOut' }}
      >
        {features.map((f, i) => (
          <div key={i} className="welcome-feature-row">
            <div className="welcome-feature-icon">{f.icon}</div>
            <div className="welcome-feature-text">{f.text}</div>
          </div>
        ))}
      </motion.div>

      {/* Disclaimer */}
      <motion.p
        className="welcome-disclaimer"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.4 }}
      >
        Built for consumer complaints in India.
        Your information stays on this device.
      </motion.p>

      {/* CTA */}
      <motion.button
        className="welcome-cta"
        onClick={onBegin}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.45, ease: 'easeOut' }}
        whileTap={{ scale: 0.97 }}
      >
        Start my complaint
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <line x1="5" y1="12" x2="19" y2="12"/>
          <polyline points="12 5 19 12 12 19"/>
        </svg>
      </motion.button>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        <div className="welcome-credit">
          <div>USAII Global AI Hackathon 2026 · Undergraduate Track</div>
          <div>Team Antigravity</div>
        </div>
      </motion.div>

    </div>
  )
}
