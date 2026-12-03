from datetime import date

from sqlalchemy import select
from sqlalchemy.orm import Session

from ..models import Expense


def month_range(month: str) -> tuple[date, date]:
    """Return [start, next_month_start) for a 'YYYY-MM' string."""
    year, mon = (int(p) for p in month.split("-"))
    start = date(year, mon, 1)
    end = date(year + 1, 1, 1) if mon == 12 else date(year, mon + 1, 1)
    return start, end


def list_expenses(
    db: Session,
    user_id: int,
    category: str | None = None,
    month: str | None = None,
) -> list[Expense]:
    """The user's expenses, newest first, optionally filtered."""
    stmt = select(Expense).where(Expense.user_id == user_id)
    if category:
        stmt = stmt.where(Expense.category == category)
    if month:
        start, end = month_range(month)
        stmt = stmt.where(Expense.date >= start, Expense.date < end)
    stmt = stmt.order_by(Expense.date.desc(), Expense.id.desc())
    return list(db.scalars(stmt))
