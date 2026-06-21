// frontend/src/api.js
// All API calls to Themis backend
// Base URL from env var — defaults to localhost:3001

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

/**
 * Send a chat message and get the next state
 */
export async function sendChat({
  messages,
  state,
  authorityId,
  collectedFacts,
  country,
  domain
}) {
  const response = await fetch(`${BASE_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages,
      state,
      authorityId,
      collectedFacts,
      country,
      domain
    })
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    throw new Error(error.error || `Server error: ${response.status}`)
  }

  return response.json()
}

/**
 * Generate the two complaint documents
 */
export async function generateComplaint({
  authorityId,
  collectedFacts,
  country,
  domain
}) {
  const response = await fetch(`${BASE_URL}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      authorityId,
      collectedFacts,
      country,
      domain
    })
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    throw new Error(error.error || `Server error: ${response.status}`)
  }

  return response.json()
}

/**
 * Check backend health
 */
export async function checkBackendHealth() {
  try {
    const response = await fetch(`${BASE_URL}/api/health`)
    return response.ok
  } catch {
    return false
  }
}
