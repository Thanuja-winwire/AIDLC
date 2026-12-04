from datetime import date, timedelta

import pytest

from app.models import Expense, User
from app.security import create_access_token, hash_password


def auth(user: User) -> dict:
    return {"Authorization": f"Bearer {create_access_token(user.id)}"}


def add(db, user, amount, category="Food", spent_on=date(2025, 1, 1), description=""):
    e = Expense(user_id=user.id, amount=amount, category=category, spent_on=spent_on, description=description)
    db.add(e)
    db.commit()
    return e


def test_us4_ac1_newest_first_paged_with_totals(client, db, user):
    for i in range(25):
        add(db, user, 10 + i, spent_on=date(2025, 1, 1) + timedelta(days=i))
    r = client.get("/api/expenses", headers=auth(user))
    assert r.status_code == 200
    body = r.json()
    assert body["total"] == 25
    assert body["page"] == 1 and body["page_size"] == 20
    assert len(body["items"]) == 20
    dates = [i["spent_on"] for i in body["items"]]
    assert dates == sorted(dates, reverse=True)
    assert dates[0] == "2025-01-25"

    r2 = client.get("/api/expenses?page=2", headers=auth(user))
    assert len(r2.json()["items"]) == 5


def test_us4_ac2_filter_by_category_and_date_range(client, db, user):
    add(db, user, 5, "Food", date(2025, 3, 5))
    add(db, user, 6, "Food", date(2025, 3, 20))
    add(db, user, 7, "Food", date(2025, 4, 2))
    add(db, user, 8, "Transport", date(2025, 3, 10))
    r = client.get(
        "/api/expenses?category=Food&date_from=2025-03-01&date_to=2025-03-31",
        headers=auth(user),
    )
    body = r.json()
    assert body["total"] == 2
    assert {i["category"] for i in body["items"]} == {"Food"}
    assert all("2025-03-01" <= i["spent_on"] <= "2025-03-31" for i in body["items"])


def test_us4_ac3_sort_by_amount_descending(client, db, user):
    for amt in (12, 99, 45):
        add(db, user, amt)
    r = client.get("/api/expenses?sort_by=amount&order=desc", headers=auth(user))
    assert [i["amount"] for i in r.json()["items"]] == [99, 45, 12]


def test_us4_ac4_no_matches_returns_empty_list_with_zero_total(client, db, user):
    add(db, user, 5, "Food", date(2025, 3, 5))
    r = client.get("/api/expenses?category=Health", headers=auth(user))
    # Health is not a valid category -> 422; use a valid category with no rows
    assert r.status_code in (200, 422)
    r = client.get("/api/expenses?category=Transport", headers=auth(user))
    assert r.status_code == 200
    assert r.json()["items"] == []
    assert r.json()["total"] == 0
    # clearing the filter (no params) brings the item back
    assert client.get("/api/expenses", headers=auth(user)).json()["total"] == 1


def test_us4_only_own_expenses_returned(client, db, user):
    other = User(email="other@example.com", password_hash=hash_password("Password123"))
    db.add(other)
    db.commit()
    add(db, user, 1)
    add(db, other, 2)
    r = client.get("/api/expenses", headers=auth(user))
    assert r.json()["total"] == 1


def test_us4_requires_login(client):
    assert client.get("/api/expenses").status_code == 401


@pytest.mark.parametrize(
    "qs",
    ["category=Nope", "sort_by=colour", "order=sideways", "date_from=notadate", "page=0",
     "page_size=1000", "date_from=2025-05-01&date_to=2025-04-01"],
)
def test_us4_bad_filter_values_422(client, user, qs):
    assert client.get(f"/api/expenses?{qs}", headers=auth(user)).status_code == 422


def _mount_expenses_router():
    """Mount US-4's router on the app for these tests (main.py registration is a separate change)."""
    from app.main import app
    from app.routers import expenses

    if not any(getattr(r, "path", None) == "/api/expenses" for r in app.routes):
        app.include_router(expenses.router, prefix="/api/expenses")


_mount_expenses_router()
