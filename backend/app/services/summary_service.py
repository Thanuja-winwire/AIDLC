from collections import defaultdict
from datetime import date
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Expense, User

RECENT_LIMIT = 5
ZERO = Decimal("0.00")


def _user_rows(db: Session, user: User) -> list[tuple[date, Decimal]]:
    stmt = select(Expense.date, Expense.amount).where(Expense.user_id == user.id)
    return [(row[0], Decimal(row[1])) for row in db.execute(stmt).all()]


def monthly_totals(db: Session, user: User) -> list[dict]:
    """Totals per calendar month, oldest first."""
    buckets: dict[str, Decimal] = defaultdict(lambda: ZERO)
    for d, amount in _user_rows(db, user):
        buckets[f"{d.year:04d}-{d.month:02d}"] += amount
    return [
        {"month": month, "total": buckets[month].quantize(Decimal("0.01"))}
        for month in sorted(buckets)
    ]


def get_summary(db: Session, user: User, today: date | None = None) -> dict:
    today = today or date.today()
    rows = _user_rows(db, user)
    total_all = sum((a for _, a in rows), ZERO)
    total_month = sum(
        (a for d, a in rows if d.year == today.year and d.month == today.month), ZERO
    )
    recent = list(
        db.scalars(
            select(Expense)
            .where(Expense.user_id == user.id)
            .order_by(Expense.date.desc(), Expense.id.desc())
            .limit(RECENT_LIMIT)
        )
    )
    return {
        "total_all_time": total_all.quantize(Decimal("0.01")),
        "total_this_month": total_month.quantize(Decimal("0.01")),
        "recent": recent,
    }
