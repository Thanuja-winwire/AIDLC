from sqlalchemy.orm import Session

from app.models import Expense
from app.schemas import ExpenseIn, ExpenseOut


def to_out(expense: Expense) -> ExpenseOut:
    return ExpenseOut(
        id=expense.id,
        amount=expense.amount_cents / 100,
        date=expense.date,
        category=expense.category,
        description=expense.description,
    )


def get_owned(db: Session, user_id: int, expense_id: int) -> Expense | None:
    """Return the expense only if it belongs to the user."""
    return (
        db.query(Expense)
        .filter(Expense.id == expense_id, Expense.user_id == user_id)
        .first()
    )


def update_expense(
    db: Session, user_id: int, expense_id: int, data: ExpenseIn
) -> Expense | None:
    expense = get_owned(db, user_id, expense_id)
    if expense is None:
        return None
    expense.amount_cents = int(data.amount * 100)
    expense.date = data.date
    expense.category = data.category
    expense.description = data.description
    db.commit()
    db.refresh(expense)
    return expense


def delete_expense(db: Session, user_id: int, expense_id: int) -> bool:
    expense = get_owned(db, user_id, expense_id)
    if expense is None:
        return False
    db.delete(expense)
    db.commit()
    return True
