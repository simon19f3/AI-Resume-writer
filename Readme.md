# LangGraph Resume Writer

LangGraph Resume Writer is a full-stack AI career assistant that turns a user's skills and experience into job-specific application content. It combines a Next.js interface, a FastAPI backend, LangGraph workflow orchestration, Google Gemini through LangChain, and ChromaDB-backed profile retrieval.

The application supports three main outputs:

- A tailored resume
- A targeted cover letter
- Interview screening questions with suggested answers

## Table of Contents

- [Overview](#overview)
- [Core Features](#core-features)
- [System Architecture](#system-architecture)
- [Application Workflow](#application-workflow)
- [Technology Stack](#technology-stack)
- [Repository Structure](#repository-structure)
- [Prerequisites](#prerequisites)
- [Environment Setup](#environment-setup)
- [Running the Application](#running-the-application)
- [Using the Application](#using-the-application)
- [API Reference](#api-reference)
- [RAG Profile Flow](#rag-profile-flow)
- [LangGraph State](#langgraph-state)
- [Development Notes](#development-notes)
- [Troubleshooting](#troubleshooting)
- [Docker Status](#docker-status)
- [Security and Privacy](#security-and-privacy)
- [Contributing](#contributing)
- [License](#license)

## Overview

The system is designed to reduce repetitive resume writing while keeping generated content grounded in the user's own profile.

1. The user enters skills and experience in the Profile Hub.
2. The profile is converted into a document and synchronized with ChromaDB.
3. The user pastes a job description and asks for a resume, cover letter, or screening preparation.
4. LangGraph routes the request to the matching generator.
5. The selected generator uses the job context and retrieved profile context to produce Markdown-compatible output.
6. FastAPI returns the result to the Next.js chat interface.

The frontend and backend communicate over HTTP on ports `3000` and `8000`.

## Core Features

### Profile Hub

The Profile page lets users:

- Add or remove technical skills
- Store a free-text experience summary
- Sync profile information to the backend
- Receive success, loading, and error feedback

### Job-Context Chat

The main page provides:

- A large job-description input
- A conversational request field
- Optimistic chat history
- Markdown-compatible text rendering
- Clear connection-error feedback
- A generated response area for resumes, letters, and interview answers

### Intent Routing

The routing node inspects the latest user message and selects:

- `resume_generator` for resume or general application requests
- `cover_letter_generator` for cover-letter requests
- `screening_generator` for interview or screening requests

### Retrieval-Augmented Generation

The profile sync endpoint replaces the existing profile document in ChromaDB before the application uses it for context. Job analysis is expected to retrieve relevant profile information rather than relying on an unrelated or generic profile.

### Conversation Checkpointing

The LangGraph workflow uses `MemorySaver`, allowing state to be associated with a thread ID supplied by the API. The frontend currently uses a fixed session ID and can be extended to generate a unique ID per browser session or user.

### Theme Support

The Next.js application includes a shared theme provider with light and dark modes.

## System Architecture

```text
Next.js Frontend (port 3000)
├── Main Career Agent chat page
├── Profile Hub
├── Shared navigation and theme provider
└── Fetch API calls
        │
        ▼
FastAPI Backend (port 8000)
├── POST /chat
├── POST /profile/sync
└── LangGraph workflow
        │
        ├── Profile Collector
        ├── Job Analyzer
        ├── Conditional Intent Router
        └── Output Generators
                ├── Resume
                ├── Cover Letter
                └── Interview Screening
        │
        ├── Google Gemini through LangChain
        └── ChromaDB profile retrieval
```

The frontend never calls Gemini or ChromaDB directly. It sends profile and chat data to FastAPI, which owns the workflow and model integration.

## Application Workflow

The compiled graph follows this general path:

```text
START
  │
  ▼
Profile Collector
  │
  ▼
Job Analyzer
  │
  ▼
Intent Router
  ├── Resume Generator ───────► END
  ├── Cover Letter Generator ─► END
  └── Screening Generator ────► END
```

The graph is compiled in `backend/graph.py` with `MemorySaver` as an in-memory checkpointer.

### Profile Collector

`profile_collector` initializes a fallback master profile when no profile is already present in workflow state. The fallback profile contains AI and frontend examples, including education, skills, and sample experience.

### Job Analyzer

`job_analyzer` retrieves profile context relevant to the supplied job description and determines a role/category for generation.

### Conditional Router

`route_request` performs intent classification against the last user message. Its output is mapped to one of the three generator nodes.

### Generators

| Node | Purpose | Primary output key |
|---|---|---|
| `resume_generator` | Creates a Markdown resume aligned to the role and profile | `resume` |
| `cover_letter_generator` | Creates a role-specific cover letter | `cover_letter` |
| `screening_generator` | Creates three technical questions and ideal answers | `screening_answers` |

## Technology Stack

### Frontend

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Lucide React icons

### Backend

- Python 3.11+
- FastAPI
- Uvicorn
- Pydantic
- python-dotenv

### AI and Retrieval

- LangGraph
- LangChain Core
- LangChain Google GenAI
- LangChain Chroma
- LangChain Community
- ChromaDB
- Google Gemini

## Repository Structure

```text
.
├── backend/
│   ├── graph.py                  # Builds and compiles the LangGraph workflow
│   ├── server.py                 # FastAPI application and HTTP endpoints
│   ├── requirements.txt          # Python dependencies
│   ├── .env                      # Local backend secrets and configuration
│   ├── chroma_db/                # Persistent local ChromaDB storage
│   ├── nodes/
│   │   ├── profile_collector.py
│   │   ├── job_analyzer.py
│   │   ├── routing.py
│   │   ├── resume_generator.py
│   │   ├── cover_letter_generator.py
│   │   └── screening_generator.py
│   ├── services/
│   │   └── rag_service.py        # Profile embedding and retrieval integration
│   └── state/
│       └── state_types.py        # Shared LangGraph typed state
├── frontend/
│   ├── app/
│   │   ├── page.tsx              # Main career-agent chat page
│   │   ├── profile/page.tsx      # Profile Hub
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/
│   │   └── Navbar.tsx
│   ├── context/
│   │   └── theme-context.tsx
│   └── package.json
├── Dockerfile
└── Readme.md
```

## Prerequisites

Install:

- Python 3.11 or later
- Node.js 20 or later
- npm
- A Google Gemini API key

Verify the tools:

```powershell
python --version
node --version
npm --version
```

## Environment Setup

Run commands from the repository root. Create a virtual environment for the backend:

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
cd backend
pip install -r requirements.txt
```

Create `backend/.env` or update the existing file:

```dotenv
GEMINI_API_KEY=your_google_gemini_api_key
PORT=8000
CHROMA_DB_PATH=./chroma_db
```

Then install the frontend packages:

```powershell
cd ..\frontend
npm install
```

Do not commit real API keys. Replace every existing committed or shared key with a new key if it has been exposed.

## Running the Application

Use two terminals.

### Terminal 1: FastAPI backend

```powershell
cd backend
.\..\venv\Scripts\Activate.ps1
uvicorn server:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at:

- `http://localhost:8000`
- Interactive docs: `http://localhost:8000/docs`

### Terminal 2: Next.js frontend

```powershell
cd frontend
npm run dev
```

Open `http://localhost:3000`.

If Next.js requires npm dependencies or reports missing modules, run:

```powershell
npm install
```

## Using the Application

1. Open **My Profile** from the user menu.
2. Add skills and describe your experience.
3. Click **Sync AI Agent**.
4. Open the main chat page.
5. Paste a job description into the left panel.
6. Enter a request such as:
   - `Write a tailored resume`
   - `Create a cover letter`
   - `Prepare interview screening answers`
7. Send the request and wait for the graph-generated response.

The backend classifies the request and selects the appropriate generator. A message containing both cover-letter and interview terms may depend on routing priority, so simple, explicit requests are recommended.

## API Reference

### Generate Career Content

```http
POST /chat
Content-Type: application/json
```

```json
{
  "message": "Create a tailored resume",
  "job_description": "We are looking for a Python engineer...",
  "thread_id": "unique-session-id"
}
```

Example response:

```json
{
  "response": "# Generated resume or fallback message",
  "role": "Analyzed role or Assistant"
}
```

The API detects resume, cover-letter, and screening requests from the message. If no specific output is available, it checks all three output fields before returning a profile-sync reminder.

### Synchronize Profile

```http
POST /profile/sync
Content-Type: application/json
```

```json
{
  "skills": ["Python", "LangGraph", "Next.js"],
  "experience": "Software engineer experienced in AI applications..."
}
```

Success response:

```json
{
  "status": "success",
  "message": "Profile synced to vector database"
}
```

FastAPI currently allows browser origins from `http://localhost:3000` and exposes the standard GET, POST, and preflight CORS methods for that origin.

## RAG Profile Flow

The profile synchronization service:

1. Converts skills into a `Technical Skills:` document section.
2. Converts experience into a `Work Experience:` document section.
3. Removes existing profile IDs from the ChromaDB collection.
4. Adds the updated profile document.

The job analyzer uses the job description to query relevant profile context. The result is placed in `focused_profile` so the resume, cover-letter, and screening prompts receive profile-grounded content.

## LangGraph State

The workflow state is defined in `backend/state/state_types.py`:

| Field | Type | Purpose |
|---|---|---|
| `messages` | Message list | User and assistant conversation |
| `master_profile` | Dict | Complete fallback or collected profile |
| `focused_profile` | Dict or retrieved context | Profile content relevant to the job |
| `job_posting` | String | Pasted job description |
| `analysis` | Dict | Role/category analysis |
| `resume` | String | Generated resume |
| `cover_letter` | String | Generated cover letter |
| `screening_answers` | String | Generated interview preparation |

The `add_messages` annotation merges new messages into the conversation instead of overwriting earlier messages.

## Development Notes

### Frontend Scripts

From `frontend/`:

```powershell
npm run dev      # Start development server
npm run build    # Create production build
npm run start    # Start production build
npm run lint     # Run ESLint
```

### Backend Development

The backend supports FastAPI auto-reload:

```powershell
cd backend
uvicorn server:app --reload --port 8000
```

The interactive Swagger UI is generated automatically at `/docs`.

### Current Integration Status

The repository contains both completed application structure and areas that may require implementation or dependency updates:

- `rag_service.py` documents profile synchronization and retrieval functions, but its model, embeddings, vector-store, and query initialization may need to be completed before the RAG flow runs.
- `job_analyzer.py` imports `query_relevant_context` but references `llm` for role classification; ensure the model dependency is imported consistently.
- The Dockerfile still references a legacy Gradio `app.py` entry point and port `7860`, while the current application is a FastAPI plus Next.js system.
- The frontend uses a fixed thread ID. Generate a UUID or authenticated user ID for isolated sessions.

These notes help contributors distinguish visible application behavior from unfinished integration work.

## Troubleshooting

### Backend cannot connect to Gemini

- Confirm `GEMINI_API_KEY` exists in `backend/.env`.
- Start the backend from `backend/` so relative environment and ChromaDB paths resolve correctly.
- Verify that the LangChain Gemini package is installed.
- Replace an invalid or revoked API key.

### Frontend cannot reach the backend

- Confirm FastAPI is running on port `8000`.
- Confirm Next.js is running on port `3000`.
- Open `http://localhost:8000/docs` to verify the backend.
- Check browser developer tools for CORS or network errors.

### Profile sync returns an error

- Confirm ChromaDB dependencies are installed.
- Confirm `CHROMA_DB_PATH` points to a writable location.
- Ensure the profile contains at least one skill or experience text.
- Inspect terminal output for vector database initialization or permission errors.

### Output is empty or generic

- Sync the profile before sending a chat request.
- Include a specific job description.
- Provide an explicit request, such as “write a resume”.
- Verify the Gemini model and profile retrieval integration are initialized.

### Next.js port conflict

Start the frontend on another port:

```powershell
npm run dev -- -p 3001
```

Update the FastAPI CORS configuration if the frontend origin changes.

## Docker Status

A Dockerfile is included, but it currently does not match the current architecture. It runs `python app.py` and exposes port `7860`, while this project uses:

- `uvicorn server:app --port 8000` for the backend
- `npm run dev` or `npm run start -- -p 3000` for the frontend

The Dockerfile should be updated or replaced with one of the following patterns before Docker deployment:

- Separate backend and frontend Dockerfiles
- Docker Compose with both services
- A multi-stage container with explicit Next.js and FastAPI startup commands

## Security and Privacy

- Keep Gemini API keys in local environment variables.
- Never paste real credentials into source files or screenshots.
- Use a unique and unpredictable `thread_id` for real user sessions.
- Review generated content for fabricated claims before submitting it.
- Treat profile and job-description text as private career data.
- Replace any key that has been committed or shared accidentally.
- Add authentication and stricter CORS rules before exposing the API publicly.

## Contributing

Contributions are welcome. When extending the project:

1. Create a focused feature branch.
2. Preserve the existing LangGraph state contract.
3. Keep profile retrieval and model configuration in the backend services.
4. Test resume, cover-letter, and screening paths independently.
5. Test profile sync before testing generated content.
6. Run frontend lint/build checks and backend startup checks.
7. Do not commit API keys, virtual environments, node modules, or local databases.

