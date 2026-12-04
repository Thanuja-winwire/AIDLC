from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Expense
from app.schemas import ExpenseListQuery


def list_expenses(db: Session, user_id: int, q: ExpenseListQuery) -> tuple[list[Expense], int]:
    """The user's own expenses, filtered, sorted and paged. Returns (items, total)."""
    conditions = [Expense.user_id == user_id]
    if q.category:
        conditions.append(Expense.category == q.category)
    if q.date_from:
        conditions.append(Expense.spent_on >= q.date_from)
    if q.date_to:
        conditions.append(Expense.spent_on <= q.date_to)

    total = db.scalar(select(func.count()).select_from(Expense).where(*conditions)) or 0

    column = Expense.spent_on if q.sort_by == "date" else Expense.amount
    primary = column.asc() if q.order == "asc" else column.desc()
    # id as tie-breaker keeps paging stable
    tiebreak = Expense.id.asc() if q.order == "asc" else Expense.id.desc()

    stmt = (
        select(Expense)
        .where(*conditions)
        .order_by(primary, tiebreak)
        .offset((q.page - 1) * q.page_size)
        .limit(q.page_size)
    )
    return list(db.scalars(stmt).all()), total
