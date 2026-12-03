from sqlalchemy import func

from app.categories import CATEGORIES
from app.database import SessionLocal
from app.models import Expense, User
from app.security import COOKIE_NAME, create_access_token


def _add(email: str, cents: int = 1000, category: str = "Food") -> int:
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.email == email).one()
        e = Expense(
            user_id=user.id,
            amount_cents=cents,
            date="2024-05-01",
            category=category,
            description="old",
        )
        db.add(e)
        db.commit()
        return e.id
    finally:
        db.close()


def _total() -> int:
    db = SessionLocal()
    try:
        return db.query(func.coalesce(func.sum(Expense.amount_cents), 0)).scalar()
    finally:
        db.close()


GOOD = {"amount": 12.5, "date": "2024-06-02", "category": "Bills", "description": "new"}


def test_us3_ac1_edit_updates_expense(auth_client):
    eid = _add("alex@example.com")
    r = auth_client.put(f"/api/expenses/{eid}", json=GOOD)
    assert r.status_code == 200
    body = r.json()
    assert body["amount"] == 12.5
    assert body["category"] == "Bills"
    assert body["date"] == "2024-06-02"
    assert body["description"] == "new"
    db = SessionLocal()
    try:
        assert db.get(Expense, eid).amount_cents == 1250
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
        {**GOOD, "amount": 0},
        {**GOOD, "amount": -5},
        {**GOOD, "amount": 1.234},
        {**GOOD, "date": "2024-13-45"},
        {**GOOD, "category": "Nope"},
        {**GOOD, "description": "x" * 201},
    ):
        assert auth_client.put(f"/api/expenses/{eid}", json=bad).status_code == 422
    assert _total() == 1000  # unchanged


def test_us3_ac3_ownership_and_auth_enforced(auth_client, other_client):
    eid = _add("alex@example.com")
    assert other_client.put(f"/api/expenses/{eid}", json=GOOD).status_code == 404
    assert other_client.delete(f"/api/expenses/{eid}").status_code == 404
    assert _total() == 1000
    auth_client.cookies.delete(COOKIE_NAME)
    assert auth_client.put(f"/api/expenses/{eid}", json=GOOD).status_code == 401
    assert auth_client.delete(f"/api/expenses/{eid}").status_code == 401


def test_us3_ac4_totals_reflect_edit_and_delete(auth_client):
    a = _add("alex@example.com", 1000)
    b = _add("alex@example.com", 500, "Transport")
    assert _total() == 1500
    auth_client.put(f"/api/expenses/{a}", json={**GOOD, "amount": 20})
    assert _total() == 2500
    auth_client.delete(f"/api/expenses/{b}")
    assert _total() == 2000


def test_categories_list_contains_other():
    assert "Other" in CATEGORIES
    assert len(CATEGORIES) == len(set(CATEGORIES))
