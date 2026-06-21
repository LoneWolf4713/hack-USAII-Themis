# Themis — Consumer Rights Complaint Assistant

## What This Is
A mobile-first web app that helps users file consumer complaints. User describes 
their problem in natural language → AI guides them through structured intake → 
app generates a ready-to-file complaint document with specific legal rights cited.

## Stack
- Frontend: React + Vite + Tailwind (mobile-first, phone access via ngrok)
- Backend: Node.js + Express (localhost:3001)
- AI: Ollama + Gemma 3 4B at localhost:11434 — NO external AI APIs
- No database. No auth. No cloud AI.

## Scope — Two Jurisdictions, Two Domains Each

### India
| Domain | Authority | Portal | Law |
|--------|-----------|--------|-----|
| Ecommerce | National Consumer Helpline (NCH) | consumerhelpline.gov.in | Consumer Protection Act 2019 + E-Commerce Rules 2020 |
| Airlines | DGCA AirSewa | airsewa.gov.in | DGCA CAR Section 3 Series M Part IV, Rev 4 (25 Jan 2023) |

### What we explicitly do NOT cover (India)
- Telecom (TRAI requires prior operator complaint — prerequisite barrier)
- Banking (RBI Ombudsman requires prior bank complaint — prerequisite barrier)
- Lost/damaged baggage (separate CAR document — out of scope)
- International airline routes (separate process)

### US — Stubs only, not built yet
US.ECOMMERCE, US.AIRLINES, US.BANKING, US.TELECOM exist as empty stubs 
in authority-config.js and rights-database.js. Do not build these.

---

## Conversation State Machine
INTAKE → CLASSIFY → CONFIRM → COLLECT → REVIEW → GENERATE

**INTAKE:** User describes problem freely. Gemma extracts country + domain + 
company name. Ends response with signal: `CLASSIFICATION: IN|ecommerce|Zepto`

**CLASSIFY:** Backend maps classification to authority from authority-config.js. 
Gemma does NOT decide the authority — the backend does via deterministic lookup.

**CONFIRM:** User sees authority card and confirms: "This looks like an ecommerce 
complaint in India, filing with NCH — is that right?"

**COLLECT:** Gemma asks required_fields for that authority one or two at a time. 
Strictly guided by authority-config.js required_fields array. Ends with signal: 
`COLLECTION_COMPLETE`

**REVIEW:** All facts shown to user for confirmation before generation.

**GENERATE:** Backend sends facts + authority config + rights object to Gemma. 
Gemma fills templates. Returns two documents.

State lives in backend. Frontend sends full conversation history each request.

---

## Key Files and What They Do

### backend/authority-config.js
WHO to complain to. Contains 2 live entries + 4 US stubs.

IN_ECOMMERCE entry contains:
- required_fields (10 fields with portal mapping)
- portal_url, portal_name, portal_auth_note
- portal_prefill (static values for NCH form)
- user_selects_on_portal (dynamic dropdowns we cannot pre-fill)
- portal_steps (14-step guide for user)
- grievance_law, rights_text, compensation_note
- document_uploads spec
- tips[]

IN_AIRLINES entry contains:
- required_fields (10 fields including issue_type choice)
- issue_to_portal_category (maps issue_type → AirSewa Step 3 option)
- issue_to_travel_phase (maps issue_type → AirSewa Step 1 phase)
- grievance_description_max_chars: 1024 (hard AirSewa portal limit)
- portal_url, portal_name, portal_auth_note
- portal_steps (step-by-step AirSewa guide)
- grievance_law, rights_text, compensation_note
- document_uploads spec
- tips[]

Helper functions exported:
- getAuthority(id) — returns authority entry or null
- getRequiredFields(id) — returns required_fields array or []

### backend/rights-database.js
WHAT the user is entitled to. Contains 2 live domains + 4 US stubs.

IN.ECOMMERCE — 4 issue types:
- NON_DELIVERY — CPA 2019 Section 2(6)(iii), 2(11), 2(47)(viii)
- DEFECTIVE_PRODUCT — CPA 2019 Section 2(6)(ii), 2(10), 2(34)
- REFUND_REFUSED — CPA 2019 Section 2(47)(viii), 2(11)(i), 2(6)(i)
- COUNTERFEIT — CPA 2019 Section 2(43), 2(47)(i)(a), 2(47)(i)(c)

IN.AIRLINES — 4 issue types:
- DENIED_BOARDING — DGCA CAR Para 3.2.2 (200%/400% of basic fare, max ₹10k/₹20k)
- CANCELLATION — DGCA CAR Para 3.3.2 (₹5k/₹7.5k/₹10k by block time)
- DELAY — DGCA CAR Para 3.4 (NO financial compensation — facilities only)
- DOWNGRADING — DGCA CAR Para 3.5.1 (75%/30%/50%/75% by sector/distance)

Each issue type contains:
- legal_basis[] — provision, text, application
- entitlements[] — condition, relief, section
- what_you_must_prove[]
- strong_phrases[] — exact legal language for complaint documents
- what_airline/company_must_do[]
- tips[]

Shared context per domain contains:
- governing_law + source URL
- jurisdiction_thresholds (for ECOMMERCE)
- filing_fee tiers (for ECOMMERCE — ₹200 to ₹4,000)
- time_limit (2 years — CPA Section 69)
- escalation_path[] (3-4 steps with URLs)
- enforcement note (for ECOMMERCE — Section 72, imprisonment up to 3 years)
- ecommerce_rules (48hr acknowledgement, 1 month resolution)
- extraordinary_circumstances_exemption (for AIRLINES)
- mode_of_compensation (for AIRLINES — no forced vouchers)
- nodal_officer obligation (for AIRLINES — Para 3.10.4)
- burden_of_proof_note (for AIRLINES — Para 3.4.5)

Helper functions exported:
- getRights(country, domain, issueType)
- getSharedContext(country, domain)
- getFilingFee(country, domain, amountInRupees)
- getStrongPhrases(country, domain, issueType)
- getEscalationPath(country, domain)

### backend/issue-classifier.js
Maps user's issue description to rights-database key.
Input: domain + user's answer to issue_type question
Output: issue_type string (e.g. "DENIED_BOARDING", "NON_DELIVERY")
Not yet built.

### backend/prompts/intake.js
Prompt 1 — Empathetic intake agent.
Extracts: country + domain + company name from free-text description.
Signal: `CLASSIFICATION: IN|ecommerce|Zepto`
Never gives advice. Never mentions authority. One clarifying question max.

### backend/prompts/collect.js
Prompt 2 — Structured field collector.
Injected with: authority name + remaining fields + collected facts so far.
Asks 1-2 fields at a time conversationally.
Signal: `COLLECTION_COMPLETE` when all required fields gathered.

### backend/prompts/generate.js
Prompt 3 — Document generator.
Injected with: authority config + collected facts + rights object for issue type.
Generates TWO documents:
- Document 1: Portal submission guide (field-by-field, what to paste where)
- Document 2: Formal email complaint letter with law references
Rules: never invent facts, always cite specific sections, include strong_phrases,
state exact entitlements, stay under 1024 chars for AirSewa grievance description.

### backend/services/llm.js
All Gemma calls go through here.
Model: gemma-4-E4B-it
Base URL: http://localhost:8080
Temperature: 0.3 for consistency

### backend/services/search.js
Reserved for future SearXNG integration.
Currently unused — domain classification done by Gemma from description.

### backend/server.js
Three routes:
- POST /api/chat — conversation states INTAKE through REVIEW
- POST /api/generate — document generation
- GET /api/health — confirm Ollama is reachable

State machine logic lives here. Parses Gemma signals. Routes to correct prompt.

### frontend/src/hooks/useComplaint.js
Single source of truth for frontend state.
```javascript
{
  phase: 'INTAKE'|'CONFIRM'|'COLLECT'|'REVIEW'|'GENERATE',
  messages: [],
  authorityId: null,
  collectedFacts: {},
  documents: null,
  isLoading: false
}
```

### frontend/src/components/ChatScreen.jsx
Renders during phases: INTAKE, CONFIRM, COLLECT, REVIEW.
Mobile-first chat UI. Fixed input bar at bottom.
Shows authority confirmation card during CONFIRM phase.
Shows collected facts summary card during REVIEW phase.

### frontend/src/components/DocumentScreen.jsx
Renders during phase: GENERATE.
Two tabs: "File Online" and "Email Company".
File Online: step-by-step portal guide + direct link button.
Email Company: formatted letter + one-tap copy button.
Back button to start new complaint.

### frontend/src/api.js
Two functions:
- sendChat(messages, state, facts) → reply + newState + updatedFacts
- generateComplaint(authorityId, facts) → { portalDocument, emailDocument }
Base URL from import.meta.env.VITE_API_URL (defaults to http://localhost:3001)

---

## Document Output Format

### Document 1 — Portal Submission Guide
Field-by-field breakdown of what to paste into the portal.
For NCH: 14 steps, includes paste-ready narrative for Grievance Details field.
For AirSewa: step-by-step guide, paste-ready text under 1024 characters.

### Document 2 — Email Complaint Letter
Formal letter to company/airline Grievance Officer or Nodal Officer.
Must include:
- Specific law reference (section/para number)
- Exact entitlement claimed (amounts where applicable)
- 14-day response deadline
- Mention of parallel portal filing
- Strong phrases from rights-database.js

---

## Critical Rules

### Gemma never invents regulatory facts
All authority details come from authority-config.js.
All legal references come from rights-database.js.
Generation prompt receives: collected facts + authority config + rights object.
Nothing else.

### AirSewa hard limit
grievance_description output for IN_AIRLINES must be under 1024 characters.
AIRSEWA_MAX_CHARS constant exported from authority-config.js.

### State transitions are signal-driven
INTAKE → CLASSIFY: triggered by `CLASSIFICATION:` signal in Gemma response
COLLECT → REVIEW: triggered by `COLLECTION_COMPLETE` signal in Gemma response
All other transitions are backend-controlled, not AI-controlled.

### Legal sources — verified documents only
IN.ECOMMERCE: Consumer Protection Act 2019 (No. 35 of 2019) + 
              Consumer Protection (E-Commerce) Rules 2020
IN.AIRLINES:  DGCA CAR Section 3 Series M Part IV, 
              Revision 4, 25 Jan 2023, File No. 23-15/2016-AED

---

## Responsible AI

- App never submits on user's behalf — user makes all submissions
- All output labeled: "This information supports your complaint. 
  It is not legal advice. Consult a lawyer for legal guidance."
- Gemma runs locally — no user data leaves the device
- AI cannot override routing decisions — authority mapping is deterministic

---
## AI Service

Model: Gemma 4 E4B (gemma-4-E4B-it-UD-Q4_K_XL.gguf)
Runtime: llama.cpp server (NOT Ollama)
Endpoint: http://localhost:8080
API format: OpenAI-compatible — POST /v1/chat/completions
Context window: 16384 tokens

Start command:
~/llama.cpp/build/bin/llama-server -m ~/models/gemma-4-E4B-it-UD-Q4_K_XL.gguf -ngl 99 --flash-attn on -c 16384 -b 2048 -ub 512 --cache-type-k q8_0 --cache-type-v q8_0 --host 0.0.0.0 --port 8080 -np 1 --reasoning on --no-mmap -t 4

Health check: http://localhost:8080/health → {"status":"ok"}

## Running Locally
# Terminal 1 — AI model (WSL2) -- No need to do this, user runs this manually himself. 
~/llama.cpp/build/bin/llama-server -m ~/models/gemma-4-E4B-it-UD-Q4_K_XL.gguf -ngl 99 --flash-attn on -c 16384 -b 2048 -ub 512 --cache-type-k q8_0 --cache-type-v q8_0 --host 0.0.0.0 --port 8080 -np 1 --reasoning on --no-mmap -t 4

# Terminal 2 — Backend (WSL2)
cd backend && npm run dev

# Terminal 3 — Frontend (WSL2)
cd frontend && npm run dev

# Terminal 4 — Mobile access (WSL2)
ngrok http 5173

## Signal System — How AI Communication Works
We never ask Gemma to output JSON. Ever.
All communication uses plain text signals parsed with string operations.

CLASSIFICATION signal (INTAKE phase):
Format: CLASSIFICATION: IN|ecommerce|Zepto
Parse: split on ': ', split result on '|'
Extracts: country, domain, company_name

COLLECTION_COMPLETE signal (COLLECT phase):
Format: COLLECTION_COMPLETE
Parse: response.includes('COLLECTION_COMPLETE')

FIELD signal (COLLECT phase):
Format: [FIELD: key = value]
Parse: regex match all [FIELD: x = y] patterns in response
Used to update collectedFacts incrementally each turn

DOCUMENT delimiter (GENERATE phase):
Format: ---DOCUMENT2---
Parse: response.split('---DOCUMENT2---')
Splits portal guide from email letter

## Reasoning Token Handling
llama.cpp with --reasoning on outputs <think>...</think> blocks.
These MUST be stripped before any signal parsing.
Strip with: response.replace(/<think>[\s\S]*?<\/think>/g, '').trim()
This happens in llm.js before returning to server.js.

## What Is Not Built Yet
- issue-classifier.js — maps user answers to rights-database keys
- server.js — conversation state machine + 3 routes
- prompts/intake.js — prompt 1
- prompts/collect.js — prompt 2
- prompts/generate.js — prompt 3
- services/llm.js — Gemma wrapper
- ChatScreen.jsx — chat UI
- DocumentScreen.jsx — document output UI
- useComplaint.js — frontend state hook
- api.js — frontend API calls

## What Is Built
- backend/authority-config.js — IN_ECOMMERCE and IN_AIRLINES fully populated
- backend/rights-database.js — IN.ECOMMERCE and IN.AIRLINES fully populated
- Project scaffold — all directories and empty files in place