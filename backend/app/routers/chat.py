from fastapi import APIRouter, Request
from pydantic import BaseModel

from app.services.rag import answer_question

router = APIRouter(prefix="/api/chat", tags=["chat"])


class ChatRequest(BaseModel):
    question: str
    top_k: int = 4


@router.post("")
def chat(request: Request, req: ChatRequest):
    kb = request.app.state.kb
    return answer_question(kb, req.question, top_k=req.top_k)
