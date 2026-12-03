from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.security import get_current_user
from app.services import summary_service

router = APIRouter(prefix="/api/summary", tags=["summary"])


@router.get("/by-category")
def by_category(
    month: str | None = Query(default=None, pattern=r"^\d{4}-(0[1-9]|1[0-2])$"),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return summary_service.category_totals(db, user, month)


@router.get("/monthly")
def monthly(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return summary_service.monthly_totals(db, user)
