from datetime import date
from decimal import Decimal

from app.models import Expense


def _add(db, user, amount, category, day):
    e = Expense(user_id=user.id, amount=Decimal(amount), category=category, date=date.fromisoformat(day))
    db.add(e)
    db.commit()
    db.refresh(e)
    return e


def test_us6_ac1_by_category_shares(client, make_user, auth_cookie, db):
    user = make_user()
    _add(db, user, "30.00", "Food", "2024-05-01")
    _add(db, user, "10.00", "Food", "2024-05-09")
    _add(db, user, "60.00", "Transport", "2024-06-02")
    cookies = auth_cookie(user)

    rows = client.get("/api/summary/by-category", cookies=cookies).json()
    assert [r["category"] for r in rows] == ["Transport", "Food"]
    assert rows[0] == {"category": "Transport", "total": 60.0, "percentage": 60.0}
    assert rows[1] == {"category": "Food", "total": 40.0, "percentage": 40.0}

    may = client.get("/api/summary/by-category?month=2024-05", cookies=cookies).json()
    assert may == [{"category": "Food", "total": 40.0, "percentage": 100.0}]
    assert client.get("/api/summary/by-category?month=2024-13", cookies=cookies).status_code == 422


def test_us6_ac2_monthly_totals_ascending(client, make_user, auth_cookie, db):
    user = make_user()
    _add(db, user, "5.50", "Food", "2024-06-15")
    _add(db, user, "4.50", "Other", "2024-06-01")
    _add(db, user, "20.00", "Health", "2024-04-30")

    rows = client.get("/api/summary/monthly", cookies=auth_cookie(user)).json()
    assert rows == [{"month": "2024-04", "total": 20.0}, {"month": "2024-06", "total": 10.0}]


def test_us6_ac3_data_changes_after_add_edit_delete(client, make_user, auth_cookie, db):
    user = make_user()
    cookies = auth_cookie(user)

    res = client.post(
        "/api/expenses",
        json={"amount": "25.00", "category": "Food", "date": "2024-05-01"},
        cookies=cookies,
    )
    assert res.status_code == 201
    assert client.get("/api/summary/monthly", cookies=cookies).json() == [{"month": "2024-05", "total": 25.0}]

    expense = db.query(Expense).one()
    expense.amount = Decimal("40.00")
    db.commit()
    assert client.get("/api/summary/monthly", cookies=cookies).json() == [{"month": "2024-05", "total": 40.0}]

    db.delete(expense)
    db.commit()
    assert client.get("/api/summary/monthly", cookies=cookies).json() == []
    assert client.get("/api/summary/by-category", cookies=cookies).json() == []


def test_us6_ac4_empty_lists_for_new_user(client, make_user, auth_cookie):
    cookies = auth_cookie(make_user())
    assert client.get("/api/summary/by-category", cookies=cookies).json() == []
    assert client.get("/api/summary/monthly", cookies=cookies).json() == []


def test_us6_summary_is_per_user_and_requires_auth(client, make_user, auth_cookie, db):
    a, b = make_user("a@example.com"), make_user("b@example.com")
    _add(db, a, "10.00", "Food", "2024-05-01")
    assert client.get("/api/summary/monthly", cookies=auth_cookie(b)).json() == []
    assert client.get("/api/summary/monthly").status_code == 401
    assert client.get("/api/summary/by-category").status_code == 401
