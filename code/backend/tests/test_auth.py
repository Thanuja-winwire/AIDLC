from app.core.models import Role, UserStatus
from tests.conftest import login, make_user


def test_register_donor_is_pending_and_cannot_login(client):
    res = client.post(
        "/auth/register",
        json={"email": "D@Shop.org", "password": "password123", "role": "DONOR", "org_name": "Shop", "address": "1 St"},
    )
    assert res.status_code == 201
    assert res.json()["status"] == "PENDING"
    assert res.json()["email"] == "d@shop.org"
    res = client.post("/auth/login", json={"email": "d@shop.org", "password": "password123"})
    assert res.status_code == 403
    assert res.json()["error"]["code"] == "ACCOUNT_INACTIVE"


def test_volunteer_active_immediately(client):
    res = client.post(
        "/auth/register",
        json={"email": "v@x.org", "password": "password123", "role": "VOLUNTEER", "contact_name": "Vee"},
    )
    assert res.status_code == 201 and res.json()["status"] == "ACTIVE"
    headers = login(client, "v@x.org")
    assert client.get("/auth/me", headers=headers).json()["role"] == "VOLUNTEER"


def test_duplicate_email_and_validation(client):
    body = {"email": "v@x.org", "password": "password123", "role": "VOLUNTEER", "contact_name": "Vee"}
    assert client.post("/auth/register", json=body).status_code == 201
    dup = client.post("/auth/register", json=body)
    assert dup.status_code == 409
    short = client.post("/auth/register", json={**body, "email": "w@x.org", "password": "short"})
    assert short.status_code == 422 and short.json()["error"]["code"] == "VALIDATION_ERROR"
    admin = client.post("/auth/register", json={**body, "email": "a@x.org", "role": "ADMIN"})
    assert admin.status_code == 422


def test_bad_password_and_unauthenticated(client, db):
    make_user(db, "n@x.org", Role.NGO)
    assert client.post("/auth/login", json={"email": "n@x.org", "password": "wrongwrong"}).status_code == 401
    assert client.get("/auth/me").status_code == 401


def test_deactivated_user_loses_access(client, db):
    user = make_user(db, "n@x.org", Role.NGO)
    headers = login(client, "n@x.org")
    user.status = UserStatus.DEACTIVATED
    db.commit()
    res = client.get("/auth/me", headers=headers)
    assert res.status_code == 403
