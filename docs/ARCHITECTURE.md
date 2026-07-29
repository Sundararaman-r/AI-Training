# Architecture

## Overview
The AI Engineer Knowledge Hub is a two-tier app: a React/Vite single-page
frontend and a FastAPI backend. The backend implements the retrieval and
generation pipeline described in the capstone brief.

```
User Interface → Backend API → NLP/Retrieval Layer → Embedding Model
→ Vector Store → Knowledge Base → LLM → Response
```

## Components

### Frontend (`frontend/`)
- React 18 + TypeScript + Vite, React Router for navigation.
- Typed API client (`src/api.ts`) talks to the backend under `/api`.
- Pages: Home, Knowledge Hub, Model Explorer (with cost calculator),
  Recommender (model + tool), Prompt Playground (multi-model compare), Chatbot.

### Backend (`backend/app/`)
- **`main.py`** — FastAPI app; on startup it loads and indexes the knowledge base.
- **`config.py`** — environment-driven settings (provider, embeddings, CORS).
- **`services/embeddings.py`** — pluggable embedder. Default `TfidfEmbedder`
  (offline, deterministic); optional `SentenceTransformerEmbedder`.
- **`services/knowledge_base.py`** — loads markdown, parses front matter, chunks by
  paragraph (~700 chars), embeds chunks, and provides cosine-similarity search.
- **`services/providers.py`** — LLM provider abstraction:
  - `MockProvider` (default) — grounded, deterministic, no credentials.
  - `OpenAICompatibleProvider` — any OpenAI-style `/chat/completions` endpoint.
  - `OllamaProvider` — local open-source models via Ollama.
- **`services/rag.py`** — retrieves top-k chunks, builds a grounded prompt, calls the
  provider, and returns the answer with cited sources.
- **`services/catalog.py`** — loads `models.json`/`tools.json`, cost estimation,
  model recommendation (quality/cost blend) and tool recommendation.
- **`services/playground.py`** — runs a prompt across selected models and returns
  output + quality + estimated cost per model.

## Data
- **`data/models.json`** — model registry: provider, license, open-source flag,
  release date, context window, modalities, per-1M token pricing, task-quality
  scores, strengths.
- **`data/tools.json`** — AI tooling catalog with categories and use cases.
- **`knowledge/*.md`** — the RAG corpus (choosing a model, prompt engineering, RAG,
  cost optimization, evaluation, open vs proprietary).

## RAG request flow
1. User asks a question in the Chatbot.
2. `POST /api/chat` → `rag.answer_question`.
3. The query is embedded and compared (cosine) against indexed chunks.
4. Top-k chunks form the context; a system prompt instructs "answer only from
   context".
5. The active provider generates the answer.
6. Response returns the answer + the source chunks (title, score, excerpt).

## Design choices
- **Zero-credential default** so the platform is always demoable and testable.
- **Pluggable providers/embeddings** so it can scale up to production models.
- **In-memory vector store** keeps the reference implementation dependency-light;
  swap in Chroma/FAISS/Pinecone for larger corpora (see the Recommender for options).
