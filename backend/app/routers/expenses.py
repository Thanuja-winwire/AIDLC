from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session

from app.categories import CATEGORIES
from app.database import get_db
from app.models import User
from app.schemas import ExpenseCreate, ExpenseOut
from app.security import get_current_user
from app.services import expense_service

router = APIRouter(prefix="/api/expenses", tags=["expenses"])


@router.post("", response_model=ExpenseOut, status_code=status.HTTP_201_CREATED)
def create_expense(
    payload: ExpenseCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return expense_service.create_expense(db, user, payload)


@router.get("", response_model=list[ExpenseOut])
def list_expenses(
    category: str | None = None,
    month: str | None = Query(default=None, pattern=r"^\d{4}-(0[1-9]|1[0-2])$"),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    if category and category not in CATEGORIES:
        raise HTTPException(status_code=422, detail="Unknown category")
    return expense_service.list_expenses(db, user, category, month)


@router.put("/{expense_id}", response_model=ExpenseOut)
def edit_expense(
    expense_id: int,
    data: ExpenseCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    expense = expense_service.update_expense(db, user.id, expense_id, data)
    if expense is None:
        raise HTTPException(status_code=404, detail="Expense not found")
    return expense


@router.delete("/{expense_id}", status_code=204)
def remove_expense(
    expense_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    if not expense_service.delete_expense(db, user.id, expense_id):
        raise HTTPException(status_code=404, detail="Expense not found")
    return Response(status_code=204)
