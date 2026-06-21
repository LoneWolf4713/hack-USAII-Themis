// frontend/src/components/RightsScreen.jsx
import { motion } from 'framer-motion'

const ShieldIcon = () => (
  <svg 
    width="16" 
    height="16" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2.5" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
)

export default function RightsScreen({ rightsBriefing, complaint, onProceed }) {
  if (!rightsBriefing) {
    return (
      <motion.div
        className="rights-screen"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        style={{ justifyContent: 'center' }}
      >
        <div className="rights-header" style={{ textAlign: 'center', marginBottom: '24px' }}>
          <h1 className="rights-title">Your complaint documents are ready.</h1>
        </div>
        <button 
          className="btn-generate" 
          onClick={onProceed}
        >
          View my complaint documents →
        </button>
      </motion.div>
    )
  }

  // Parse rights field into individual bullet points
  const bullets = rightsBriefing.rights
    ? rightsBriefing.rights
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.startsWith('•'))
        .map(line => line.substring(1).trim())
    : []

  const parsedBullets = bullets.map(b => {
    const lastBracketIdx = b.lastIndexOf('[')
    if (lastBracketIdx !== -1) {
      return {
        text: b.substring(0, lastBracketIdx).trim(),
        citation: b.substring(lastBracketIdx).trim()
      }
    }
    return { text: b, citation: '' }
  })

  const companyName = complaint?.collectedFacts?.company_name || 'the company'

  return (
    <motion.div
      className="rights-screen"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
    >
      <div className="rights-header">
        <h1 className="rights-title">Your Rights Briefing</h1>
        <p className="rights-subtitle">Based on your dispute with {companyName}</p>
      </div>

      {/* SECTION 1 — Situation card */}
      <div className="rights-card">
        <div className="rights-card-label">Your Situation</div>
        <p className="rights-card-text">{rightsBriefing.situation}</p>
      </div>

      {/* SECTION 2 — Rights card */}
      <div className="rights-card">
        <div className="rights-card-label">Your Rights Under Indian Law</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {parsedBullets.map((bullet, idx) => (
            <div key={idx} className="rights-bullet-row">
              <div className="rights-bullet-icon">
                <ShieldIcon />
              </div>
              <div className="rights-bullet-text">
                {bullet.text}{' '}
                {bullet.citation && (
                  <span className="rights-bullet-citation">{bullet.citation}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 3 — Next steps card */}
      <div className="rights-card">
        <div className="rights-card-label">What Happens Next</div>
        <p className="rights-card-text">{rightsBriefing.nextSteps}</p>
      </div>

      <button className="btn-generate" onClick={onProceed} style={{ marginTop: 'auto' }}>
        View my complaint documents →
      </button>
    </motion.div>
  )
}
