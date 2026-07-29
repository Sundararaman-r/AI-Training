"""Prompt Playground: run a prompt across multiple models and compare.

For each selected model we return the generated output plus objective
comparison data from the catalog (task quality and estimated cost for this
prompt), so engineers can weigh quality against price side by side.
"""
from __future__ import annotations

from typing import List

from app.services.catalog import estimate_cost, get_model
from app.services.providers import get_provider


def _estimate_tokens(text: str) -> int:
    # Rough heuristic: ~4 characters per token.
    return max(1, len(text) // 4)


def run_playground(
    prompt: str,
    model_ids: List[str],
    system: str = "",
    temperature: float = 0.2,
    task: str = "chat",
) -> List[dict]:
    provider = get_provider()
    input_tokens = _estimate_tokens(system) + _estimate_tokens(prompt)
    results = []
    for model_id in model_ids:
        model = get_model(model_id)
        if model is None:
            continue
        persona_system = (
            f"{system}\n\n" if system else ""
        ) + f"(Respond as if you were the model '{model['name']}' by {model['provider']}.)"
        output = provider.generate(persona_system.strip(), prompt, temperature)
        output_tokens = _estimate_tokens(output)
        results.append(
            {
                "model_id": model_id,
                "model_name": model["name"],
                "provider_vendor": model["provider"],
                "output": output,
                "quality_for_task": model.get("task_scores", {}).get(task),
                "estimated_input_tokens": input_tokens,
                "estimated_output_tokens": output_tokens,
                "estimated_cost_usd": estimate_cost(model, input_tokens, output_tokens),
                "generation_provider": provider.name,
            }
        )
    return results
