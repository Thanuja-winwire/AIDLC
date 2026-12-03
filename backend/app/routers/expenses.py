from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.schemas import ExpenseIn, ExpenseOut
from app.security import get_current_user
from app.services import expense_service

router = APIRouter(prefix="/api/expenses", tags=["expenses"])


@router.put("/{expense_id}", response_model=ExpenseOut)
def edit_expense(
    expense_id: int,
    data: ExpenseIn,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    expense = expense_service.update_expense(db, user.id, expense_id, data)
    if expense is None:
        raise HTTPException(status_code=404, detail="Expense not found")
    return expense_service.to_out(expense)


@router.delete("/{expense_id}", status_code=204)
def remove_expense(
    expense_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    if not expense_service.delete_expense(db, user.id, expense_id):
        raise HTTPException(status_code=404, detail="Expense not found")
    return Response(status_code=204)
