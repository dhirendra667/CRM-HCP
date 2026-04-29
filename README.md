# AI- CRM HCP Module – Log Interaction Screen

A full-stack AI-powered CRM system for Healthcare Professional (HCP) interaction management, built for pharmaceutical field representatives.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Redux Toolkit, React Router v6, Tailwind CSS |
| Backend | Python, FastAPI |
| AI Agent | LangGraph |
| LLMs | Groq – `llama-3.1-8b-instant` (primary), `llama-3.3-70b-versatile` (context) |
| Database | PostgreSQL (SQLAlchemy ORM) |
| Font | Google Inter |

---

## Project Structure

```
crm-hcp/
├── frontend/
│   └── src/
│       ├── pages/
│       │   ├── HCP/
│       │   │   ├── Dashboard.jsx
│       │   │   ├── LogInteraction.jsx     ← Main screen
│       │   │   └── InteractionList.jsx
│       │   └── NotFound.jsx
│       ├── components/
│       │   └── HCP/
│       │       ├── Layout.jsx
│       │       └── AIChatPanel.jsx        ← AI chat interface
│       ├── redux/
│       │   ├── slices/
│       │   │   ├── interactionSlice.js
│       │   │   └── agentSlice.js
│       │   └── store/
│       │       └── store.js
│       └── services/
│           └── axiosInstance.js
│
└── backend/
    ├── main.py
    ├── requirements.txt
    └── app/
        ├── agents/
        │   └── hcp_agent.py               ← LangGraph agent + 5 tools
        ├── routers/
        │   ├── interactions.py
        │   └── agent.py
        ├── schemas/
        │   └── schemas.py
        └── db/
            └── database.py
```

---

## LangGraph Agent & 5 Tools

The LangGraph agent acts as an intelligent CRM assistant embedded in the UI. It routes user messages through a graph of nodes to decide which tool to invoke.

### Tool 1: `log_interaction`
Captures full HCP interaction data. Uses the Groq LLM (`llama-3.1-8b-instant`) to auto-generate a professional AI summary from the raw fields provided.

### Tool 2: `edit_interaction`
Modifies a specific field of an existing logged interaction by ID. Validates field names against the allowed schema before accepting updates.

### Tool 3: `summarize_interaction`
Takes raw, unstructured meeting notes and uses `llama-3.3-70b-versatile` to extract structured fields: topics, outcomes, sentiment, follow-ups, and a professional summary.

### Tool 4: `get_hcp_history`
Returns all past interactions for a given HCP, enabling context-aware preparation before a new meeting.

### Tool 5: `suggest_follow_up`
Uses the LLM to generate 3–5 specific, context-aware follow-up actions based on the last interaction's summary, sentiment, and product discussed.

---

## Setup & Run

### Prerequisites
- Node.js 18+
- Python 3.10+
- PostgreSQL running locally

### Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env
# Edit .env and add your GROQ_API_KEY and DATABASE_URL

# Run the server
uvicorn main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`  
Swagger docs: `http://localhost:8000/docs`

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

The app will be available at `http://localhost:5173`

---

## Environment Variables

### Backend `.env`
```
DATABASE_URL=postgresql://postgres:password@localhost:5432/crm_hcp
GROQ_API_KEY=your_groq_api_key_here
```

Get your Groq API key at: https://console.groq.com

---

## Features

- **Dual-mode interaction logging**: Structured form OR conversational AI chat
- **AI Chat Panel**: Describe an interaction in natural language → agent extracts and prefills the form
- **5 LangGraph tools** for the full sales rep workflow
- **Sentiment tracking**: Positive / Neutral / Negative per interaction
- **AI-generated summaries** via Groq LLM
- **In-line editing**: Click any field in the interaction list to edit inline
- **Redux state management** for both interactions and chat history
- **Feature-based folder structure** matching real-world React projects

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/interactions/` | List all interactions |
| POST | `/api/interactions/` | Create new interaction |
| GET | `/api/interactions/{id}` | Get single interaction |
| PUT | `/api/interactions/{id}` | Update interaction |
| DELETE | `/api/interactions/{id}` | Delete interaction |
| POST | `/api/agent/chat` | Chat with LangGraph agent |
