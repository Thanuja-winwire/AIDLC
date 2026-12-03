from collections import defaultdict
from datetime import date
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Expense, User

RECENT_LIMIT = 5
ZERO = Decimal("0.00")


def _money(value: Decimal) -> float:
    return float(round(value, 2))


def _user_rows(db: Session, user: User) -> list[tuple[date, Decimal]]:
    stmt = select(Expense.date, Expense.amount).where(Expense.user_id == user.id)
    return [(row[0], Decimal(row[1])) for row in db.execute(stmt).all()]


def category_totals(db: Session, user: User, month: str | None = None) -> list[dict]:
    """Spending per category for the user, largest first.

    `month` is an optional "YYYY-MM" filter. Each row carries its share of the
    total as a percentage so the pie chart can label slices directly.
    """
    totals: dict[str, Decimal] = defaultdict(Decimal)
    for expense in db.query(Expense).filter(Expense.user_id == user.id):
        if month and expense.date.strftime("%Y-%m") != month:
            continue
        totals[expense.category] += expense.amount

    grand = sum(totals.values(), Decimal("0"))
    rows = [
        {
            "category": category,
            "total": _money(total),
            "percentage": round(float(total / grand * 100), 1) if grand else 0.0,
        }
        for category, total in totals.items()
    ]
    rows.sort(key=lambda r: (-r["total"], r["category"]))
    return rows


def monthly_totals(db: Session, user: User) -> list[dict]:
    """Spending per calendar month for the user, oldest month first."""
    totals: dict[str, Decimal] = defaultdict(Decimal)
    for expense in db.query(Expense).filter(Expense.user_id == user.id):
        totals[expense.date.strftime("%Y-%m")] += expense.amount
    return [{"month": month, "total": _money(totals[month])} for month in sorted(totals)]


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
