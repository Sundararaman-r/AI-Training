from fastapi import APIRouter, HTTPException, Request

router = APIRouter(prefix="/api/knowledge", tags=["knowledge"])


@router.get("")
def list_articles(request: Request):
    kb = request.app.state.kb
    return [
        {
            "slug": a.slug,
            "title": a.title,
            "tags": a.tags,
            "summary": a.summary,
        }
        for a in kb.articles
    ]


@router.get("/search")
def search(request: Request, q: str, top_k: int = 4):
    kb = request.app.state.kb
    return {"query": q, "results": kb.search(q, top_k=top_k)}


@router.get("/{slug}")
def get_article(request: Request, slug: str):
    kb = request.app.state.kb
    article = next((a for a in kb.articles if a.slug == slug), None)
    if article is None:
        raise HTTPException(status_code=404, detail="Article not found")
    return {
        "slug": article.slug,
        "title": article.title,
        "tags": article.tags,
        "summary": article.summary,
        "content": article.content,
    }
