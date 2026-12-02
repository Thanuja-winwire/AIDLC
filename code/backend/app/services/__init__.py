"""Service layer: business rules live here; routers stay thin."""


def paginate(query, page: int, page_size: int, convert) -> dict:
    page = max(1, page)
    page_size = min(max(1, page_size), 100)
    total = query.count()
    rows = query.offset((page - 1) * page_size).limit(page_size).all()
    return {"items": [convert(r) for r in rows], "total": total, "page": page, "page_size": page_size}


def like(term: str) -> str:
    escaped = term.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
    return f"%{escaped}%"
