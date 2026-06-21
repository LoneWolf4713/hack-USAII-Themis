# Themis — Consumer Rights Complaint Assistant

A mobile-first web app where users describe a consumer complaint in natural language, an AI guides them through a structured conversation, and the app generates a ready-to-file complaint document with specific legal rights referenced.

## Tech Stack

- **Frontend**: React + Vite + Tailwind CSS (mobile-first)
- **Backend**: Node.js + Express
- **AI**: Ollama running Gemma 3 4B at `localhost:11434`
- No database. No authentication. No external AI APIs.

## Getting Started

### Prerequisites

- Node.js 18+
- [Ollama](https://ollama.ai) installed and running
- Gemma 3 4B pulled: `ollama pull gemma3:4b`

### Backend

```bash
cd backend
npm install
npm run dev   # starts on http://localhost:3001
```

### Frontend

```bash
cd frontend
npm install
npm run dev   # starts on http://localhost:5173
```

## Directory Structure

```
themis/
├── backend/
│   ├── server.js              # Express server + state machine
│   ├── authority-config.js    # 6 complaint authority configs
│   ├── rights-database.js     # Country/domain/issue rights DB
│   ├── issue-classifier.js    # NL → issue_type key mapper
│   ├── prompts/
│   │   ├── intake.js          # Prompt 1: empathetic intake
│   │   ├── collect.js         # Prompt 2: field collector
│   │   └── generate.js        # Prompt 3: document generator
│   └── services/
│       ├── ollama.js          # Ollama/Gemma API wrapper
│       └── search.js          # Reserved: SearXNG integration
└── frontend/
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx            # Root: ChatScreen ↔ DocumentScreen
        ├── api.js             # Backend API calls
        ├── components/
        │   ├── ChatScreen.jsx     # Chat UI (INTAKE→REVIEW phases)
        │   └── DocumentScreen.jsx # Doc viewer (GENERATE phase)
        └── hooks/
            └── useComplaint.js    # Global complaint state
```

## Complaint Flow

```
INTAKE → CLASSIFY → CONFIRM → COLLECT → REVIEW → GENERATE
```

## Supported Authorities

| ID | Country | Domain | Authority |
|---|---|---|---|
| IN_ECOMMERCE | India | E-Commerce | NCH |
| IN_AIRLINES | India | Airlines | DGCA AirSewa |
| US_ECOMMERCE | USA | E-Commerce | FTC + BBB |
| US_AIRLINES | USA | Airlines | DOT |
| US_BANKING | USA | Banking | CFPB |
| US_TELECOM | USA | Telecom | FCC |
