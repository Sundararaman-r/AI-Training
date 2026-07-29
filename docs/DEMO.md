# Demo & Use Cases

Start the backend and frontend (see the README), then walk through these scenarios.

## Use case 1 — "Which model should I use for coding on a budget?"
1. Go to **Recommender → Model recommender**.
2. Task = `coding`, Priority = `Cost first`, check **Open-source only**.
3. Click **Recommend models**.
4. Result: open-weight models (e.g. Qwen2.5 72B, Llama 3.1 70B) ranked with a
   quality-vs-cost score and an estimated monthly cost at your volume.

## Use case 2 — "What's the latest model and how much will it cost me?"
1. Go to **Model Explorer**.
2. Adjust the cost calculator (input/output tokens, monthly requests).
3. The table re-ranks by estimated monthly cost and highlights per-task quality.
   Compare context windows, modalities, open vs proprietary, and release-era models.

## Use case 3 — "Learn and build optimized prompts"
1. Read **Knowledge Hub → Prompt Engineering Techniques**.
2. Go to **Prompt Playground**.
3. Enter a system prompt + prompt, select 2–3 models, choose a task type, **Compare**.
4. See each model's output alongside its quality score and estimated per-call cost —
   iterate on the prompt and compare again.

## Use case 4 — "Ask a question and get a grounded answer" (RAG)
1. Go to **AI Chatbot**.
2. Click a suggestion like *"How can I reduce LLM cost?"* or type your own.
3. The bot answers using retrieved knowledge-base passages and lists its **sources**
   with relevance scores.

## Use case 5 — "Find the right tools for RAG"
1. Go to **Recommender → Tool recommender**.
2. Enter `rag` (or `evaluation`, `observability`, `local inference`).
3. Get a ranked list of relevant tools (LangChain, LlamaIndex, Chroma, FAISS, …)
   with descriptions and links.

## Turning on live generation
By default answers come from the offline mock provider (clearly labelled). To get
real model output, set `LLM_PROVIDER=openai` + `OPENAI_API_KEY`, or
`LLM_PROVIDER=ollama` with a local Ollama server, then restart the backend. The
Chatbot and Playground immediately use the live provider — no code changes.
