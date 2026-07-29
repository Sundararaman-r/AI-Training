"""Load the model and tool catalogs and provide recommendation logic."""
from __future__ import annotations

import json
from functools import lru_cache
from typing import List

from app.config import get_settings


@lru_cache
def load_models() -> List[dict]:
    settings = get_settings()
    with open(settings.data_dir / "models.json", encoding="utf-8") as f:
        return json.load(f)


@lru_cache
def load_tools() -> List[dict]:
    settings = get_settings()
    with open(settings.data_dir / "tools.json", encoding="utf-8") as f:
        return json.load(f)


def get_model(model_id: str) -> dict | None:
    return next((m for m in load_models() if m["id"] == model_id), None)


def estimate_cost(model: dict, input_tokens: int, output_tokens: int, requests: int = 1) -> float:
    per_request = (
        input_tokens / 1_000_000 * model["input_cost_per_1m"]
        + output_tokens / 1_000_000 * model["output_cost_per_1m"]
    )
    return round(per_request * requests, 4)


def recommend_models(
    task: str,
    priority: str = "balanced",
    open_source_only: bool = False,
    min_context: int = 0,
    modalities: List[str] | None = None,
    monthly_requests: int = 100_000,
    avg_input_tokens: int = 1000,
    avg_output_tokens: int = 300,
    top_k: int = 3,
) -> List[dict]:
    """Score models for a task, blending quality and cost per the priority."""
    modalities = modalities or []
    candidates = []
    for model in load_models():
        if open_source_only and not model.get("open_source"):
            continue
        if model.get("context_window", 0) < min_context:
            continue
        if modalities and not all(m in model.get("modalities", []) for m in modalities):
            continue
        quality = model.get("task_scores", {}).get(task)
        if quality is None:
            # Unknown task: fall back to an average of all scores.
            scores = list(model.get("task_scores", {}).values())
            quality = sum(scores) / len(scores) if scores else 0
        monthly_cost = estimate_cost(
            model, avg_input_tokens, avg_output_tokens, monthly_requests
        )
        candidates.append(
            {
                "model": model,
                "quality": quality,
                "monthly_cost": monthly_cost,
            }
        )

    if not candidates:
        return []

    max_cost = max(c["monthly_cost"] for c in candidates) or 1.0
    weights = {
        "quality": (0.85, 0.15),
        "balanced": (0.6, 0.4),
        "cost": (0.3, 0.7),
    }.get(priority, (0.6, 0.4))
    q_w, c_w = weights

    for c in candidates:
        quality_norm = c["quality"] / 10.0
        cost_norm = 1 - (c["monthly_cost"] / max_cost)  # cheaper is better
        c["score"] = round(q_w * quality_norm + c_w * cost_norm, 4)

    candidates.sort(key=lambda c: c["score"], reverse=True)
    ranked = []
    for c in candidates[:top_k]:
        model = c["model"]
        ranked.append(
            {
                "id": model["id"],
                "name": model["name"],
                "provider": model["provider"],
                "open_source": model["open_source"],
                "context_window": model["context_window"],
                "modalities": model["modalities"],
                "quality_for_task": c["quality"],
                "estimated_monthly_cost_usd": c["monthly_cost"],
                "score": c["score"],
                "why": _explain(model, task, c),
            }
        )
    return ranked


def _explain(model: dict, task: str, scored: dict) -> str:
    bits = [f"scores {scored['quality']}/10 for {task}"]
    if model.get("open_source"):
        bits.append("open-source / self-hostable")
    bits.append(f"~${scored['monthly_cost']}/mo at the given volume")
    if model.get("strengths"):
        bits.append("strengths: " + ", ".join(model["strengths"][:3]))
    return "; ".join(bits)


def recommend_tools(use_case: str, top_k: int = 5) -> List[dict]:
    use_case = use_case.lower().strip()
    scored = []
    for tool in load_tools():
        haystack = " ".join(
            [
                tool["name"].lower(),
                tool["category"].lower(),
                tool["description"].lower(),
                " ".join(tool.get("use_cases", [])),
            ]
        )
        score = 0
        for token in use_case.split():
            if token in haystack:
                score += 1
        if use_case in tool.get("use_cases", []) or use_case == tool["category"]:
            score += 3
        if score > 0:
            scored.append((score, tool))
    scored.sort(key=lambda x: x[0], reverse=True)
    if not scored:
        # Return a general starter kit if nothing matches.
        return load_tools()[:top_k]
    return [t for _, t in scored[:top_k]]
