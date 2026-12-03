from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from ..categories import CATEGORIES
from ..database import get_db
from ..models import User
from ..schemas import ExpenseOut
from ..security import get_current_user
from ..services import expense_service

router = APIRouter(prefix="/api/expenses", tags=["expenses"])


@router.get("", response_model=list[ExpenseOut])
def list_expenses(
    category: str | None = None,
    month: str | None = Query(default=None, pattern=r"^\d{4}-(0[1-9]|1[0-2])$"),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if category and category not in CATEGORIES:
        raise HTTPException(422, "Unknown category")
    return expense_service.list_expenses(db, user.id, category, month)
