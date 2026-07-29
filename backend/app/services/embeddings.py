"""Pluggable text embedding backends.

Default is a TF-IDF vectorizer (pure scikit-learn, fully offline and
deterministic) so the app works with no downloads or credentials. Optionally
switch to Sentence Transformers for higher-quality semantic embeddings.
"""
from __future__ import annotations

from typing import List

import numpy as np

from app.config import get_settings


class Embedder:
    def fit(self, documents: List[str]) -> None:  # pragma: no cover - interface
        raise NotImplementedError

    def embed(self, texts: List[str]) -> np.ndarray:  # pragma: no cover
        raise NotImplementedError

    @property
    def name(self) -> str:  # pragma: no cover - interface
        raise NotImplementedError


class TfidfEmbedder(Embedder):
    def __init__(self) -> None:
        from sklearn.feature_extraction.text import TfidfVectorizer

        self._vectorizer = TfidfVectorizer(
            stop_words="english", ngram_range=(1, 2), min_df=1
        )
        self._fitted = False

    def fit(self, documents: List[str]) -> None:
        self._vectorizer.fit(documents)
        self._fitted = True

    def embed(self, texts: List[str]) -> np.ndarray:
        if not self._fitted:
            raise RuntimeError("Embedder must be fit before embedding.")
        return self._vectorizer.transform(texts).toarray().astype("float32")

    @property
    def name(self) -> str:
        return "tfidf"


class SentenceTransformerEmbedder(Embedder):
    def __init__(self, model_name: str) -> None:
        from sentence_transformers import SentenceTransformer

        self._model = SentenceTransformer(model_name)
        self._model_name = model_name

    def fit(self, documents: List[str]) -> None:
        # Nothing to fit for a pretrained model.
        return None

    def embed(self, texts: List[str]) -> np.ndarray:
        return np.asarray(
            self._model.encode(texts, normalize_embeddings=True), dtype="float32"
        )

    @property
    def name(self) -> str:
        return f"sentence-transformers/{self._model_name}"


def build_embedder() -> Embedder:
    settings = get_settings()
    if settings.embedding_backend == "sentence-transformers":
        try:
            return SentenceTransformerEmbedder(settings.st_model)
        except Exception:
            # Fall back gracefully if the library/model isn't available.
            return TfidfEmbedder()
    return TfidfEmbedder()
