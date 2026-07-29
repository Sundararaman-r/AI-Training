import os
from functools import lru_cache
from pathlib import Path


class Settings:
    """Runtime configuration read from environment variables.

    The app is designed to run with zero external credentials (using the
    built-in ``mock`` LLM provider and a local TF-IDF embedder). Set the
    variables below to plug in real providers.
    """

    def __init__(self) -> None:
        self.base_dir = Path(__file__).resolve().parent
        self.data_dir = self.base_dir / "data"
        self.knowledge_dir = self.base_dir / "knowledge"

        # LLM provider: "mock" | "openai" | "ollama"
        self.llm_provider = os.getenv("LLM_PROVIDER", "mock").lower()

        # OpenAI-compatible settings (works with OpenAI, Groq, Together, etc.)
        self.openai_api_key = os.getenv("OPENAI_API_KEY", "")
        self.openai_base_url = os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1")
        self.openai_model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")

        # Ollama settings
        self.ollama_base_url = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
        self.ollama_model = os.getenv("OLLAMA_MODEL", "llama3.2")

        # Embeddings: "tfidf" (default, offline) | "sentence-transformers"
        self.embedding_backend = os.getenv("EMBEDDING_BACKEND", "tfidf").lower()
        self.st_model = os.getenv("ST_MODEL", "all-MiniLM-L6-v2")

        # CORS
        self.cors_origins = os.getenv("CORS_ORIGINS", "*").split(",")


@lru_cache
def get_settings() -> Settings:
    return Settings()
