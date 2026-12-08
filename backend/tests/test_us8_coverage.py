"""US-8 direct tests: import the schemas, service and router themselves and exercise them.

The router is mounted on a local app, so these tests do not depend on main.py
registering it. If the shared password helpers are not in app.core.security yet,
a stand-in is installed before the service is imported.
"""
import hashlib

import pytest
from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient
from pydantic import ValidationError

import app.core.security as sec

if not hasattr(sec, "hash_password"):

    def _hash(password: str) -> str:
        return hashlib.pbkdf2_hmac("sha256", password.encode(), b"test-salt", 1000).hex()

    sec.hash_password = _hash
    sec.verify_password = lambda p, h: _hash(p) == h

from app.routers import users as users_router  # noqa: E402
from app.schemas.user_schemas import UserActiveUpdate, UserCreate, UserOut  # noqa: E402
from app.services import user_service  # noqa: E402

DATA = {
    "name": " Sam Staff ",
    "email": "Sam@Example.com",
    "phone": "555",
    "password": "temp-pass-123",
    "role": "staff",
}


@pytest.fixture()
def local_client(db):
    local = FastAPI()
    local.include_router(users_router.router, prefix="/api")
    return TestClient(local)


def test_us8_schema_validation():
    assert UserCreate(**DATA).role == "staff"
    assert UserActiveUpdate(is_active=False).is_active is False
    with pytest.raises(ValidationError):
        UserCreate(**{**DATA, "role": "admin"})
    with pytest.raises(ValidationError):
        UserCreate(**{**DATA, "password": "short"})
    with pytest.raises(ValidationError):
        UserCreate(**{**DATA, "email": "not-an-email"})


def test_us8_ac1_service_creates_lists_and_toggles(db):
    user = user_service.create_user(db, UserCreate(**DATA))
    assert user.email == "sam@example.com" and user.name == "Sam Staff"
    assert user.is_active is True and user.password_hash != DATA["password"]
    assert UserOut.model_validate(user).role == "staff"
    with pytest.raises(HTTPException) as dup:
        user_service.create_user(db, UserCreate(**DATA))
    assert dup.value.status_code == 409
    assert [u.id for u in user_service.list_users(db)] == [user.id]
    assert user_service.list_users(db, "delivery_partner") == []
    assert user_service.set_active(db, user.id, False).is_active is False
    with pytest.raises(HTTPException) as missing:
        user_service.set_active(db, 9999, True)
    assert missing.value.status_code == 404


def test_us8_ac2_router_deactivates_account(local_client, make_user, auth):
    admin = make_user("admin")
    created = local_client.post("/api/users", json=DATA, headers=auth(admin))
    assert created.status_code == 201
    uid = created.json()["id"]
    res = local_client.patch(f"/api/users/{uid}", json={"is_active": False}, headers=auth(admin))
    assert res.status_code == 200 and res.json()["is_active"] is False
    listed = local_client.get("/api/users?role=staff", headers=auth(admin)).json()
    assert [u["is_active"] for u in listed] == [False]


def test_us8_ac3_router_rejects_non_admin(local_client, make_user, auth):
    staff = make_user("staff")
    assert local_client.get("/api/users", headers=auth(staff)).status_code == 403
    assert local_client.post("/api/users", json=DATA, headers=auth(staff)).status_code == 403
    assert local_client.get("/api/users").status_code == 401
