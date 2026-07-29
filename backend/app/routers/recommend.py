from typing import List, Optional

from fastapi import APIRouter
from pydantic import BaseModel

from app.services.catalog import recommend_models, recommend_tools

router = APIRouter(prefix="/api/recommend", tags=["recommend"])


class ModelRecoRequest(BaseModel):
    task: str = "chat"
    priority: str = "balanced"  # quality | balanced | cost
    open_source_only: bool = False
    min_context: int = 0
    modalities: Optional[List[str]] = None
    monthly_requests: int = 100_000
    avg_input_tokens: int = 1000
    avg_output_tokens: int = 300
    top_k: int = 3


@router.post("/models")
def models(req: ModelRecoRequest):
    return {
        "task": req.task,
        "priority": req.priority,
        "recommendations": recommend_models(
            task=req.task,
            priority=req.priority,
            open_source_only=req.open_source_only,
            min_context=req.min_context,
            modalities=req.modalities,
            monthly_requests=req.monthly_requests,
            avg_input_tokens=req.avg_input_tokens,
            avg_output_tokens=req.avg_output_tokens,
            top_k=req.top_k,
        ),
    }


@router.get("/tools")
def tools(use_case: str, top_k: int = 5):
    return {"use_case": use_case, "recommendations": recommend_tools(use_case, top_k)}
