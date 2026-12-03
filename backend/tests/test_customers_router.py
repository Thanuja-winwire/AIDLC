"""Direct tests of app.routers.customers (US-14 own-profile endpoints).

The router is mounted on a minimal FastAPI app so this file imports and
exercises customers.py itself, independent of the main app wiring.
"""
import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.database import get_db
from app.models import Customer
from app.routers import customers as customers_module
from app.security import create_access_token
from tests.conftest import make_user


@pytest.fixture()
def api(session_factory):
    app = FastAPI()
    app.include_router(customers_module.router, prefix="/api")

    def override_get_db():
        db = session_factory()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    return TestClient(app)


def _customer(db_session, email="cust@example.com", with_profile=True, address="1 Main St"):
    user = make_user(db_session, "customer", email=email, name="Cust")
    if with_profile:
        db_session.add(
            Customer(user_id=user.id, name="Cust", email=email, phone="000", address=address)
        )
        db_session.commit()
    return user, {"Authorization": f"Bearer {create_access_token(user)}"}


def test_us14_ac1_registered_customer_profile_is_readable_with_token(api, db_session):
    _, h = _customer(db_session)
    r = api.get("/api/customers/me", headers=h)
    assert r.status_code == 200
    body = r.json()
    assert body["name"] == "Cust"
    assert body["email"] == "cust@example.com"
    assert body["address"] == "1 Main St"


def test_us14_ac2_profile_rejects_missing_or_invalid_token_with_401(api, db_session):
    _customer(db_session)
    assert api.get("/api/customers/me").status_code == 401
    bad = {"Authorization": "Bearer not-a-real-token"}
    assert api.get("/api/customers/me", headers=bad).status_code == 401
    assert api.patch("/api/customers/me", json={"address": "x"}, headers=bad).status_code == 401


def test_us14_ac3_updating_address_shows_new_address_on_profile(api, db_session):
    _, h = _customer(db_session)
    upd = api.patch("/api/customers/me", json={"address": "9 New Rd"}, headers=h)
    assert upd.status_code == 200
    assert upd.json()["address"] == "9 New Rd"
    assert api.get("/api/customers/me", headers=h).json()["address"] == "9 New Rd"


def test_us14_ac3_update_name_and_phone_syncs_user_and_leaves_address(api, db_session):
    user, h = _customer(db_session)
    r = api.patch("/api/customers/me", json={"name": "  New Name ", "phone": "777"}, headers=h)
    assert r.status_code == 200
    assert r.json()["name"] == "New Name"
    assert r.json()["phone"] == "777"
    assert r.json()["address"] == "1 Main St"
    db_session.refresh(user)
    assert user.name == "New Name" and user.phone == "777"


def test_us14_ac3_customer_only_sees_and_edits_own_profile(api, db_session):
    _, h1 = _customer(db_session, email="a@example.com", address="A St")
    _, h2 = _customer(db_session, email="b@example.com", address="B St")
    api.patch("/api/customers/me", json={"address": "A2"}, headers=h1)
    assert api.get("/api/customers/me", headers=h1).json()["address"] == "A2"
    assert api.get("/api/customers/me", headers=h2).json()["address"] == "B St"


def test_us14_ac3_invalid_update_rejected_and_non_customer_forbidden(api, db_session):
    _, h = _customer(db_session)
    assert api.patch("/api/customers/me", json={"name": ""}, headers=h).status_code == 422
    staff = make_user(db_session, "staff", email="s@example.com")
    sh = {"Authorization": f"Bearer {create_access_token(staff)}"}
    assert api.get("/api/customers/me", headers=sh).status_code == 403
    assert api.patch("/api/customers/me", json={"address": "x"}, headers=sh).status_code == 403


def test_us14_ac3_customer_without_profile_gets_404(api, db_session):
    _, h = _customer(db_session, email="np@example.com", with_profile=False)
    assert api.get("/api/customers/me", headers=h).status_code == 404
    assert api.patch("/api/customers/me", json={"address": "x"}, headers=h).status_code == 404
