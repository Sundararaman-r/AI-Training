# AI Engineer Knowledge Hub

An **interactive + intelligent platform** that helps engineers keep up with AI:
discover which model fits a task, see the latest models and their cost/capability
trade-offs, learn and practice prompt engineering, and get grounded answers from a
RAG chatbot.

This is a capstone reference implementation. It runs **fully offline with zero
credentials** (built-in mock LLM + local TF-IDF embeddings) and can be switched to
real providers (OpenAI-compatible or Ollama) with a single environment variable.

## Key capabilities (maps to the capstone brief)

| Capability | Where |
|---|---|
| Knowledge Hub with AI content | `Knowledge Hub` page + `backend/app/knowledge/*.md` |
| AI Chatbot using RAG | `AI Chatbot` page + `backend/app/services/rag.py` |
| Prompt Playground for experimentation | `Prompt Playground` page + `backend/app/services/playground.py` |
| Tool Recommendation Engine | `Recommender` page + `backend/app/services/catalog.py` |
| Model discovery / cost effectiveness | `Model Explorer` page (`models.json` + cost calculator) |

## Architecture (logical view)

```
User Interface (React/Vite)
      │
      ▼
Backend API (FastAPI)
      │
      ▼
NLP / Retrieval Layer  ──►  Embedding Model (TF-IDF | Sentence-Transformers)
      │                              │
      │                              ▼
      │                       Vector Store (in-memory cosine)
      │                              │
      ▼                              ▼
LLM Provider (mock | OpenAI | Ollama)  ◄── Knowledge Base (markdown)
      │
      ▼
   Response (grounded + cited sources)
```

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) and
[`docs/DEMO.md`](docs/DEMO.md).

## Quick start

### 1. Backend (FastAPI)
```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
API docs at http://localhost:8000/docs, health at http://localhost:8000/api/health.

### 2. Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173. The dev server proxies `/api` to the backend.

## Using real LLMs (optional)

The app defaults to an offline **mock** provider so everything is demoable with no
keys. To use live generation, set environment variables before starting the backend:

**OpenAI-compatible** (OpenAI, Groq, Together, etc.):
```bash
export LLM_PROVIDER=openai
export OPENAI_API_KEY=sk-...
export OPENAI_BASE_URL=https://api.openai.com/v1   # or a compatible endpoint
export OPENAI_MODEL=gpt-4o-mini
```

**Ollama** (local open-source models — matches the brief's open-source requirement):
```bash
export LLM_PROVIDER=ollama
export OLLAMA_MODEL=llama3.2
# requires a running `ollama serve`
```

**Higher-quality embeddings** (optional, downloads a small model):
```bash
export EMBEDDING_BACKEND=sentence-transformers
```

## Project layout
```
backend/
  app/
    main.py            # FastAPI app + startup (loads knowledge base)
    config.py          # env-driven settings
    data/              # models.json, tools.json (catalogs)
    knowledge/         # markdown knowledge base (RAG corpus)
    routers/           # chat, knowledge, models, playground, recommend, tools
    services/          # embeddings, knowledge_base, providers, rag, playground, catalog
frontend/
  src/
    api.ts             # typed API client
    pages/             # Home, Knowledge, Models, Recommender, Playground, Chatbot
docs/
  ARCHITECTURE.md
  DEMO.md
```

## Extending the knowledge base
Drop a new markdown file with front matter into `backend/app/knowledge/` and restart
the backend — it is chunked, embedded, and indexed automatically.
```markdown
---
title: My New Article
tags: [topic, subtopic]
summary: One-line summary.
---
# My New Article
...
```
