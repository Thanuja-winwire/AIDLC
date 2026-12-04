from datetime import date
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.constants import CATEGORIES, DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE
from app.database import get_db
from app.models import User
from app.schemas import ExpenseListOut, ExpenseListQuery
from app.security import get_current_user
from app.services import expense_service

router = APIRouter()


@router.get("", response_model=ExpenseListOut)
def list_expenses(
    category: str | None = None,
    date_from: date | None = None,
    date_to: date | None = None,
    sort_by: Literal["date", "amount"] = "date",
    order: Literal["asc", "desc"] = "desc",
    page: int = Query(1, ge=1),
    page_size: int = Query(DEFAULT_PAGE_SIZE, ge=1, le=MAX_PAGE_SIZE),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if category and category not in CATEGORIES:
        raise HTTPException(422, f"Unknown category '{category}'")
    if date_from and date_to and date_from > date_to:
        raise HTTPException(422, "date_from must not be after date_to")

    q = ExpenseListQuery(
        category=category,
        date_from=date_from,
        date_to=date_to,
        sort_by=sort_by,
        order=order,
        page=page,
        page_size=page_size,
    )
    items, total = expense_service.list_expenses(db, user.id, q)
    return ExpenseListOut(items=items, total=total, page=page, page_size=page_size)
