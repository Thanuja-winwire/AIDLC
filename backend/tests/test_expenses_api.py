from datetime import date
from decimal import Decimal

from sqlalchemy import func

from app.categories import CATEGORIES
from app.database import SessionLocal
from app.models import Expense, User
from app.security import COOKIE_NAME

VALID = {"amount": "12.50", "category": "Food", "date": "2024-05-01", "note": "Lunch"}


def _post(client, cookies, **overrides):
    body = {**VALID, **overrides}
    body = {k: v for k, v in body.items() if v is not None}
    return client.post("/api/expenses", json=body, cookies=cookies)


def test_us2_ac1_expense_saved_under_logged_in_user_and_listed(
    client, make_user, auth_cookie, db
):
    user = make_user()
    cookies = auth_cookie(user)

    res = _post(client, cookies)
    assert res.status_code == 201
    data = res.json()
    assert data["category"] == "Food"
    assert float(data["amount"]) == 12.5

    stored = db.query(Expense).all()
    assert len(stored) == 1 and stored[0].user_id == user.id

    listed = client.get("/api/expenses", cookies=cookies).json()
    assert [e["id"] for e in listed] == [data["id"]]


def test_us2_ac1_list_only_shows_own_expenses(client, make_user, auth_cookie):
    a, b = make_user("a@example.com"), make_user("b@example.com")
    _post(client, auth_cookie(a))
    assert client.get("/api/expenses", cookies=auth_cookie(b)).json() == []


def test_us2_ac2_amount_zero_or_negative_rejected(client, make_user, auth_cookie):
    cookies = auth_cookie(make_user())
    for bad in ["0", "-5", "0.00"]:
        assert _post(client, cookies, amount=bad).status_code == 422
    assert client.get("/api/expenses", cookies=cookies).json() == []


def test_us2_ac3_missing_date_rejected(client, make_user, auth_cookie):
    cookies = auth_cookie(make_user())
    res = _post(client, cookies, date=None)
    assert res.status_code == 422


def test_us2_ac4_category_must_be_one_of_seven(client, make_user, auth_cookie):
    cookies = auth_cookie(make_user())
    cats = client.get("/api/categories", cookies=cookies)
    assert cats.status_code == 200
    names = cats.json()
    assert len(names) == 7
    for name in names:
        assert _post(client, cookies, category=name).status_code == 201
    assert _post(client, cookies, category="Gambling").status_code == 422


def test_requires_authentication(client):
    assert client.post("/api/expenses", json=VALID).status_code == 401
    assert client.get("/api/expenses").status_code == 401


# ---- US-3: edit and delete ----


def _add(email: str, amount: str = "10.00", category: str = "Food") -> int:
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.email == email).one()
        e = Expense(
            user_id=user.id,
            amount=Decimal(amount),
            date=date(2024, 5, 1),
            category=category,
            note="old",
        )
        db.add(e)
        db.commit()
        return e.id
    finally:
        db.close()


def _total() -> Decimal:
    db = SessionLocal()
    try:
        return Decimal(str(db.query(func.coalesce(func.sum(Expense.amount), 0)).scalar()))
    finally:
        db.close()


GOOD = {"amount": "12.50", "date": "2024-06-02", "category": "Housing", "note": "new"}


def test_us3_ac1_edit_updates_expense(auth_client):
    eid = _add("alex@example.com")
    r = auth_client.put(f"/api/expenses/{eid}", json=GOOD)
    assert r.status_code == 200
    body = r.json()
    assert float(body["amount"]) == 12.5
    assert body["category"] == "Housing"
    assert body["date"] == "2024-06-02"
    assert body["note"] == "new"
    db = SessionLocal()
    try:
        assert db.get(Expense, eid).amount == Decimal("12.50")
    finally:
        db.close()


def test_us3_ac2_delete_removes_expense(auth_client):
    eid = _add("alex@example.com")
    assert auth_client.delete(f"/api/expenses/{eid}").status_code == 204
    db = SessionLocal()
    try:
        assert db.get(Expense, eid) is None
    finally:
        db.close()
    assert auth_client.delete(f"/api/expenses/{eid}").status_code == 404


def test_us3_ac3_edit_validation_rejects_bad_input(auth_client):
    eid = _add("alex@example.com")
    for bad in (
        {**GOOD, "amount": "0"},
        {**GOOD, "amount": "-5"},
        {**GOOD, "date": "2024-13-45"},
        {**GOOD, "category": "Nope"},
    ):
        assert auth_client.put(f"/api/expenses/{eid}", json=bad).status_code == 422
    assert _total() == Decimal("10")  # unchanged


def test_us3_ac3_ownership_and_auth_enforced(auth_client, other_client):
    eid = _add("alex@example.com")
    assert other_client.put(f"/api/expenses/{eid}", json=GOOD).status_code == 404
    assert other_client.delete(f"/api/expenses/{eid}").status_code == 404
    assert _total() == Decimal("10")
    auth_client.cookies.delete(COOKIE_NAME)
    assert auth_client.put(f"/api/expenses/{eid}", json=GOOD).status_code == 401
    assert auth_client.delete(f"/api/expenses/{eid}").status_code == 401


def test_us3_ac4_totals_reflect_edit_and_delete(auth_client):
    a = _add("alex@example.com", "10")
    b = _add("alex@example.com", "5", "Transport")
    assert _total() == Decimal("15")
    auth_client.put(f"/api/expenses/{a}", json={**GOOD, "amount": "20"})
    assert _total() == Decimal("25")
    auth_client.delete(f"/api/expenses/{b}")
    assert _total() == Decimal("20")


def test_categories_list_contains_other():
    assert "Other" in CATEGORIES
    assert len(CATEGORIES) == len(set(CATEGORIES))


# ---- US-4: browse transaction history ----


def test_US4_AC1_lists_own_expenses_newest_first(client, make_user, auth, add_expense):
    alex = make_user("alex4@example.com")
    other = make_user("other@example.com")
    add_expense(alex, "2024-05-01", description="old")
    add_expense(alex, "2024-05-20", description="new-a")
    add_expense(alex, "2024-05-20", description="new-b")
    add_expense(other, "2024-05-25", description="not mine")
    auth(alex)

    res = client.get("/api/expenses")

    assert res.status_code == 200
    assert [e["note"] for e in res.json()] == ["new-b", "new-a", "old"]
    assert {"id", "amount", "category", "note", "date"} <= set(res.json()[0])


def test_US4_AC2_filters_by_category_and_month(client, make_user, auth, add_expense):
    alex = make_user("alex4@example.com")
    add_expense(alex, "2024-05-10", "Food", description="may food")
    add_expense(alex, "2024-05-11", "Transport", description="may bus")
    add_expense(alex, "2024-06-01", "Food", description="june food")
    add_expense(alex, "2023-12-31", "Food", description="dec food")
    auth(alex)

    by_cat = client.get("/api/expenses", params={"category": "Food"}).json()
    assert {e["note"] for e in by_cat} == {"may food", "june food", "dec food"}

    by_month = client.get("/api/expenses", params={"month": "2024-05"}).json()
    assert {e["note"] for e in by_month} == {"may food", "may bus"}

    both = client.get(
        "/api/expenses", params={"category": "Food", "month": "2024-05"}
    ).json()
    assert [e["note"] for e in both] == ["may food"]

    dec = client.get("/api/expenses", params={"month": "2023-12"}).json()
    assert [e["note"] for e in dec] == ["dec food"]


def test_US4_requires_authentication(client):
    assert client.get("/api/expenses").status_code == 401


def test_US4_rejects_invalid_filters(client, make_user, auth):
    auth(make_user("alex4@example.com"))
    assert client.get("/api/expenses", params={"month": "2024-13"}).status_code == 422
    assert client.get("/api/expenses", params={"category": "Nope"}).status_code == 422


def test_US4_categories_endpoint(client, make_user, auth):
    auth(make_user("alex4@example.com"))
    res = client.get("/api/categories")
    assert res.status_code == 200
    assert "Food" in res.json()
