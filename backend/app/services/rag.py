"""RAG chatbot: retrieve knowledge-base context, then generate a grounded answer."""
from __future__ import annotations

from app.services.knowledge_base import KnowledgeBase
from app.services.providers import get_provider

SYSTEM_PROMPT = (
    "You are the AI Engineer Knowledge Hub assistant. Answer the user's question "
    "using ONLY the provided context. If the context does not contain the answer, "
    "say you don't have that information in the knowledge base. Be concise and "
    "practical, and prefer actionable guidance for AI engineers."
)


def answer_question(kb: KnowledgeBase, question: str, top_k: int = 4) -> dict:
    sources = kb.search(question, top_k=top_k)
    if sources:
        context = "\n\n".join(
            f"[{i + 1}] {s['article_title']}: {s['text']}" for i, s in enumerate(sources)
        )
    else:
        context = "(no relevant context found)"

    prompt = f"Context:\n{context}\n\nQuestion: {question}\n\nAnswer:"
    provider = get_provider()
    answer = provider.generate(SYSTEM_PROMPT, prompt)

    return {
        "answer": answer,
        "provider": provider.name,
        "sources": [
            {
                "title": s["article_title"],
                "slug": s["article_slug"],
                "score": s["score"],
                "excerpt": s["text"][:280] + ("…" if len(s["text"]) > 280 else ""),
            }
            for s in sources
        ],
    }
