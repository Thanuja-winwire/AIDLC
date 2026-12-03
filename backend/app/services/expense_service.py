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
