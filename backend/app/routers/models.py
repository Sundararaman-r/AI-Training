from typing import List

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.services.catalog import estimate_cost, get_model, load_models

router = APIRouter(prefix="/api/models", tags=["models"])


class CostRequest(BaseModel):
    model_ids: List[str]
    input_tokens: int = 1000
    output_tokens: int = 300
    monthly_requests: int = 100_000


@router.get("")
def list_models():
    return load_models()


@router.get("/{model_id}")
def get_single_model(model_id: str):
    model = get_model(model_id)
    if model is None:
        raise HTTPException(status_code=404, detail="Model not found")
    return model


@router.post("/cost")
def cost(req: CostRequest):
    out = []
    for model_id in req.model_ids:
        model = get_model(model_id)
        if model is None:
            continue
        out.append(
            {
                "model_id": model_id,
                "model_name": model["name"],
                "per_request_usd": estimate_cost(
                    model, req.input_tokens, req.output_tokens, 1
                ),
                "monthly_usd": estimate_cost(
                    model, req.input_tokens, req.output_tokens, req.monthly_requests
                ),
            }
        )
    return {"results": out}
