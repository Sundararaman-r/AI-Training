from typing import List

from fastapi import APIRouter
from pydantic import BaseModel

from app.services.playground import run_playground

router = APIRouter(prefix="/api/playground", tags=["playground"])


class PlaygroundRequest(BaseModel):
    prompt: str
    model_ids: List[str]
    system: str = ""
    temperature: float = 0.2
    task: str = "chat"


@router.post("")
def playground(req: PlaygroundRequest):
    return {
        "prompt": req.prompt,
        "results": run_playground(
            prompt=req.prompt,
            model_ids=req.model_ids,
            system=req.system,
            temperature=req.temperature,
            task=req.task,
        ),
    }
