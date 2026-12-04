from datetime import date

from app.models import Expense
from app.schemas import ExpenseListQuery
from app.services import expense_service


def _add(db, user, amount, category="Food", spent_on=date(2025, 1, 1)):
    db.add(Expense(user_id=user.id, amount=amount, category=category, spent_on=spent_on, description=""))
    db.commit()


def _q(**kw):
    base = dict(category=None, date_from=None, date_to=None, sort_by="date", order="desc", page=1, page_size=20)
    base.update(kw)
    return ExpenseListQuery(**base)


def test_us4_ac1_service_pages_newest_first(db, user):
    for d in range(1, 6):
        _add(db, user, d, spent_on=date(2025, 1, d))
    items, total = expense_service.list_expenses(db, user.id, _q(page_size=2, page=2))
    assert total == 5
    assert [i.spent_on.day for i in items] == [3, 2]


def test_us4_ac2_service_filters_category_and_dates(db, user):
    _add(db, user, 1, "Food", date(2025, 3, 5))
    _add(db, user, 2, "Bills", date(2025, 3, 6))
    _add(db, user, 3, "Food", date(2025, 5, 1))
    items, total = expense_service.list_expenses(
        db, user.id, _q(category="Food", date_from=date(2025, 3, 1), date_to=date(2025, 3, 31))
    )
    assert total == 1 and items[0].category == "Food"


def test_us4_ac3_service_sorts_by_amount_both_directions(db, user):
    for a in (5, 50, 20):
        _add(db, user, a)
    desc, _ = expense_service.list_expenses(db, user.id, _q(sort_by="amount", order="desc"))
    asc, _ = expense_service.list_expenses(db, user.id, _q(sort_by="amount", order="asc"))
    assert [float(i.amount) for i in desc] == [50, 20, 5]
    assert [float(i.amount) for i in asc] == [5, 20, 50]


def test_us4_ac4_service_no_matches_gives_empty_and_zero(db, user):
    _add(db, user, 5, "Food")
    items, total = expense_service.list_expenses(db, user.id, _q(category="Bills"))
    assert items == [] and total == 0
