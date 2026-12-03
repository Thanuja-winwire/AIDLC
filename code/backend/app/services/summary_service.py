from collections import defaultdict
from decimal import Decimal

from sqlalchemy.orm import Session

from app.models import Expense, User


def _money(value: Decimal) -> float:
    return float(round(value, 2))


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
