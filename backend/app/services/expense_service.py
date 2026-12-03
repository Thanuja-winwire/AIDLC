from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Expense, User
from app.schemas import ExpenseCreate


def create_expense(db: Session, user: User, data: ExpenseCreate) -> Expense:
    expense = Expense(
        user_id=user.id,
        amount=data.amount,
        category=data.category,
        date=data.date,
        note=data.note,
    )
    db.add(expense)
    db.commit()
    db.refresh(expense)
    return expense


def list_expenses(db: Session, user: User) -> list[Expense]:
    stmt = (
        select(Expense)
        .where(Expense.user_id == user.id)
        .order_by(Expense.date.desc(), Expense.id.desc())
    )
    return list(db.scalars(stmt))


def get_owned(db: Session, user_id: int, expense_id: int) -> Expense | None:
    """Return the expense only if it belongs to the user."""
    return db.scalars(
        select(Expense).where(Expense.id == expense_id, Expense.user_id == user_id)
    ).first()


def update_expense(
    db: Session, user_id: int, expense_id: int, data: ExpenseCreate
) -> Expense | None:
    expense = get_owned(db, user_id, expense_id)
    if expense is None:
        return None
    expense.amount = data.amount
    expense.date = data.date
    expense.category = data.category
    expense.note = data.note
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
