from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.routers import chat, knowledge, models, playground, recommend, tools
from app.services.knowledge_base import KnowledgeBase
from app.services.providers import provider_status

app = FastAPI(
    title="AI Engineer Knowledge Hub API",
    description="Knowledge hub, RAG chatbot, prompt playground, model & tool recommender.",
    version="1.0.0",
)

settings = get_settings()
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup() -> None:
    app.state.kb = KnowledgeBase.load()


@app.get("/api/health")
def health():
    kb = getattr(app.state, "kb", None)
    return {
        "status": "ok",
        "articles": len(kb.articles) if kb else 0,
        "chunks": len(kb.chunks) if kb else 0,
        "embedder": kb.embedder.name if kb and kb.embedder else None,
        "llm": provider_status(),
    }


app.include_router(knowledge.router)
app.include_router(models.router)
app.include_router(recommend.router)
app.include_router(tools.router)
app.include_router(chat.router)
app.include_router(playground.router)
