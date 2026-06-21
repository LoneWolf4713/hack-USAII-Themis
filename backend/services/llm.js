// backend/services/llm.js
// Wrapper for llama.cpp server running Gemma 4 E4B
// Endpoint: http://localhost:8080/v1/chat/completions
// API format: OpenAI-compatible
// CRITICAL: strips <think>...</think> reasoning tokens before returning

const LLM_BASE_URL = 'http://localhost:8080'
const MODEL_NAME = 'gemma-4-E4B-it'
const DEFAULT_TEMPERATURE = 0.3
const DEFAULT_MAX_TOKENS = 2048

/**
 * Call Gemma via llama.cpp server
 * @param {string} systemPrompt - the system instruction
 * @param {Array} messages - conversation history 
 *   format: [{ role: 'user'|'assistant', content: string }]
 * @param {object} options - override defaults
 * @param {number} options.temperature - default 0.3
 * @param {number} options.maxTokens - default 1024
 * @returns {Promise<string>} clean response text, reasoning tokens stripped
 */
async function callLLM(systemPrompt, messages, options = {}) {
  const temperature = options.temperature ?? DEFAULT_TEMPERATURE
  const maxTokens = options.maxTokens ?? DEFAULT_MAX_TOKENS

  // Build the full messages array with system prompt first
  const fullMessages = [
    { role: 'system', content: systemPrompt },
    ...messages
  ]

  const requestBody = {
    model: MODEL_NAME,
    messages: fullMessages,
    temperature,
    max_tokens: maxTokens,
    stream: false
  }

  let response
  try {
    response = await fetch(`${LLM_BASE_URL}/v1/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody)
    })
  } catch (err) {
    throw new Error(
      `LLM server unreachable at ${LLM_BASE_URL}. ` +
      `Is llama.cpp running? Original error: ${err.message}`
    )
  }

  if (!response.ok) {
    const errorText = await response.text().catch(() => 'unknown error')
    throw new Error(
      `LLM server returned ${response.status}: ${errorText}`
    )
  }

  let data
  try {
    data = await response.json()
  } catch (err) {
    throw new Error(`LLM server returned invalid JSON: ${err.message}`)
  }

  const rawContent = data?.choices?.[0]?.message?.content

  if (!rawContent || rawContent.trim() === '') {
    console.warn(
      '[llm.js] Empty content received — model likely hit token limit during reasoning. ' +
      `finish_reason: ${data?.choices?.[0]?.finish_reason}`
    )
    return '__EMPTY_RESPONSE__'
  }

  // Strip reasoning tokens — llama.cpp --reasoning on produces these
  const clean = rawContent
    .replace(/<think>[\s\S]*?<\/think>/g, '')
    .trim()

  return clean
}

/**
 * Check if llama.cpp server is healthy
 * @returns {Promise<boolean>}
 */
async function checkHealth() {
  try {
    const response = await fetch(`${LLM_BASE_URL}/health`)
    const data = await response.json()
    return data?.status === 'ok'
  } catch {
    return false
  }
}

export { callLLM, checkHealth }
