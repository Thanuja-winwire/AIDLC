from datetime import date
from decimal import Decimal

from app.models import Expense


def _add(db, user, amount, d, category="Food", note=None):
    db.add(Expense(user_id=user.id, amount=Decimal(amount), category=category, date=d, note=note))
    db.commit()


def test_us5_ac1_totals_all_time_and_this_month(client, db, make_user, auth_cookie):
    user = make_user()
    today = date.today()
    _add(db, user, "10.50", today)
    _add(db, user, "4.25", today)
    _add(db, user, "100.00", date(2000, 1, 15))
    res = client.get("/api/summary", cookies=auth_cookie(user))
    assert res.status_code == 200
    body = res.json()
    assert Decimal(body["total_all_time"]) == Decimal("114.75")
    assert Decimal(body["total_this_month"]) == Decimal("14.75")


def test_us5_ac2_monthly_totals_ascending(client, db, make_user, auth_cookie):
    user = make_user()
    _add(db, user, "5.00", date(2024, 3, 2))
    _add(db, user, "20.00", date(2024, 1, 31))
    _add(db, user, "7.50", date(2024, 3, 20))
    res = client.get("/api/summary/monthly", cookies=auth_cookie(user))
    assert res.status_code == 200
    data = [(m["month"], Decimal(m["total"])) for m in res.json()]
    assert data == [("2024-01", Decimal("20.00")), ("2024-03", Decimal("12.50"))]


def test_us5_ac3_recent_five_newest_first(client, db, make_user, auth_cookie):
    user = make_user()
    for day in range(1, 8):
        _add(db, user, "1.00", date(2024, 2, day), note=f"n{day}")
    res = client.get("/api/summary", cookies=auth_cookie(user))
    recent = res.json()["recent"]
    assert [r["note"] for r in recent] == ["n7", "n6", "n5", "n4", "n3"]


def test_us5_ac3_only_own_expenses(client, db, make_user, auth_cookie):
    me = make_user("me@example.com")
    other = make_user("other@example.com")
    _add(db, me, "3.00", date.today())
    _add(db, other, "999.00", date.today())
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
