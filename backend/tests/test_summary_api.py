from datetime import date
from decimal import Decimal

from app.models import Expense


def _add(db, user, amount, category, day, note=None):
    d = day if isinstance(day, date) else date.fromisoformat(day)
    e = Expense(user_id=user.id, amount=Decimal(amount), category=category, date=d, note=note)
    db.add(e)
    db.commit()
    db.refresh(e)
    return e


def test_us5_ac1_totals_all_time_and_this_month(client, db, make_user, auth_cookie):
    user = make_user()
    today = date.today()
    _add(db, user, "10.50", "Food", today)
    _add(db, user, "4.25", "Food", today)
    _add(db, user, "100.00", "Food", date(2000, 1, 15))
    res = client.get("/api/summary", cookies=auth_cookie(user))
    assert res.status_code == 200
    body = res.json()
    assert Decimal(body["total_all_time"]) == Decimal("114.75")
    assert Decimal(body["total_this_month"]) == Decimal("14.75")


def test_us5_ac2_monthly_totals_ascending(client, db, make_user, auth_cookie):
    user = make_user()
    _add(db, user, "5.00", "Food", date(2024, 3, 2))
    _add(db, user, "20.00", "Food", date(2024, 1, 31))
    _add(db, user, "7.50", "Food", date(2024, 3, 20))
    res = client.get("/api/summary/monthly", cookies=auth_cookie(user))
    assert res.status_code == 200
    data = [(m["month"], Decimal(str(m["total"]))) for m in res.json()]
    assert data == [("2024-01", Decimal("20.00")), ("2024-03", Decimal("12.50"))]


def test_us5_ac3_recent_five_newest_first(client, db, make_user, auth_cookie):
    user = make_user()
    for day in range(1, 8):
        _add(db, user, "1.00", "Food", date(2024, 2, day), note=f"n{day}")
    res = client.get("/api/summary", cookies=auth_cookie(user))
    recent = res.json()["recent"]
    assert [r["note"] for r in recent] == ["n7", "n6", "n5", "n4", "n3"]


def test_us5_ac3_only_own_expenses(client, db, make_user, auth_cookie):
    me = make_user("me@example.com")
    other = make_user("other@example.com")
    _add(db, me, "3.00", "Food", date.today())
    _add(db, other, "999.00", "Food", date.today())
    body = client.get("/api/summary", cookies=auth_cookie(me)).json()
    assert Decimal(body["total_all_time"]) == Decimal("3.00")
    assert len(body["recent"]) == 1


def test_us5_ac4_empty_summary(client, make_user, auth_cookie):
    user = make_user()
    body = client.get("/api/summary", cookies=auth_cookie(user)).json()
    assert Decimal(body["total_all_time"]) == 0
    assert Decimal(body["total_this_month"]) == 0
    assert body["recent"] == []
    assert client.get("/api/summary/monthly", cookies=auth_cookie(user)).json() == []


def test_us5_requires_auth(client):
    assert client.get("/api/summary").status_code == 401
    assert client.get("/api/summary/monthly").status_code == 401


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
