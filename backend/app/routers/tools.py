from fastapi import APIRouter

from app.services.catalog import load_tools

router = APIRouter(prefix="/api/tools", tags=["tools"])


@router.get("")
def list_all_tools():
    return load_tools()
