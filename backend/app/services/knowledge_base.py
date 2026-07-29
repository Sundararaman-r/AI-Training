"""Load knowledge-base markdown, chunk it, and build an in-memory vector store."""
from __future__ import annotations

import re
from dataclasses import dataclass, field
from pathlib import Path
from typing import List

import numpy as np

from app.config import get_settings
from app.services.embeddings import Embedder, build_embedder


@dataclass
class Article:
    slug: str
    title: str
    tags: List[str]
    summary: str
    content: str


@dataclass
class Chunk:
    article_slug: str
    article_title: str
    text: str


def _parse_front_matter(raw: str) -> tuple[dict, str]:
    meta: dict = {}
    body = raw
    if raw.startswith("---"):
        parts = raw.split("---", 2)
        if len(parts) == 3:
            _, fm, body = parts
            for line in fm.strip().splitlines():
                if ":" not in line:
                    continue
                key, _, value = line.partition(":")
                key = key.strip()
                value = value.strip()
                if value.startswith("[") and value.endswith("]"):
                    meta[key] = [
                        v.strip() for v in value[1:-1].split(",") if v.strip()
                    ]
                else:
                    meta[key] = value
    return meta, body.strip()


def _chunk_text(text: str, max_chars: int = 700) -> List[str]:
    """Chunk by paragraph, packing paragraphs up to ~max_chars."""
    paragraphs = [p.strip() for p in re.split(r"\n\s*\n", text) if p.strip()]
    chunks: List[str] = []
    current = ""
    for para in paragraphs:
        if len(current) + len(para) + 2 <= max_chars:
            current = f"{current}\n\n{para}".strip()
        else:
            if current:
                chunks.append(current)
            if len(para) <= max_chars:
                current = para
            else:
                for i in range(0, len(para), max_chars):
                    chunks.append(para[i : i + max_chars])
                current = ""
    if current:
        chunks.append(current)
    return chunks


@dataclass
class KnowledgeBase:
    articles: List[Article] = field(default_factory=list)
    chunks: List[Chunk] = field(default_factory=list)
    embedder: Embedder | None = None
    _matrix: np.ndarray | None = None

    @classmethod
    def load(cls) -> "KnowledgeBase":
        settings = get_settings()
        kb = cls()
        for path in sorted(Path(settings.knowledge_dir).glob("*.md")):
            raw = path.read_text(encoding="utf-8")
            meta, body = _parse_front_matter(raw)
            article = Article(
                slug=path.stem,
                title=str(meta.get("title", path.stem)),
                tags=list(meta.get("tags", [])) if isinstance(meta.get("tags"), list) else [],
                summary=str(meta.get("summary", "")),
                content=body,
            )
            kb.articles.append(article)
            for chunk_text in _chunk_text(body):
                kb.chunks.append(
                    Chunk(
                        article_slug=article.slug,
                        article_title=article.title,
                        text=chunk_text,
                    )
                )
        kb._build_index()
        return kb

    def _build_index(self) -> None:
        self.embedder = build_embedder()
        corpus = [f"{c.article_title}\n{c.text}" for c in self.chunks]
        # TF-IDF needs the corpus to fit; pretrained embedders ignore fit().
        self.embedder.fit(corpus)
        self._matrix = self.embedder.embed(corpus)

    def search(self, query: str, top_k: int = 4) -> List[dict]:
        if self._matrix is None or self.embedder is None or not self.chunks:
            return []
        q = self.embedder.embed([query])[0]
        scores = self._cosine(self._matrix, q)
        top_idx = np.argsort(scores)[::-1][:top_k]
        results = []
        for idx in top_idx:
            score = float(scores[idx])
            if score <= 0:
                continue
            chunk = self.chunks[idx]
            results.append(
                {
                    "article_slug": chunk.article_slug,
                    "article_title": chunk.article_title,
                    "text": chunk.text,
                    "score": round(score, 4),
                }
            )
        return results

    @staticmethod
    def _cosine(matrix: np.ndarray, vector: np.ndarray) -> np.ndarray:
        m_norm = np.linalg.norm(matrix, axis=1)
        v_norm = np.linalg.norm(vector)
        denom = m_norm * v_norm
        denom[denom == 0] = 1e-9
        return (matrix @ vector) / denom
