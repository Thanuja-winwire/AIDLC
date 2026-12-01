from datetime import datetime, timedelta

from app.models import User
from app.database import SessionLocal
from app.security import create_access_token, hash_password, verify_password

from .conftest import login


def test_password_hash_roundtrip():
    h = hash_password("Secret123")
    assert h != "Secret123" and verify_password("Secret123", h)
    assert not verify_password("wrong", h)


def test_register_and_login(client):
    r = client.post("/api/auth/register", json={"email": "A@x.com", "password": "Passw0rd1", "full_name": "A"})
    assert r.status_code == 201 and r.json()["role"] == "CUSTOMER"
    assert "password" not in r.text
    headers = login(client, "a@x.com", "Passw0rd1")
    assert client.get("/api/auth/me", headers=headers).json()["email"] == "a@x.com"


def test_register_rejects_weak_password_and_duplicates(client):
    assert client.post("/api/auth/register", json={"email": "a@x.com", "password": "short", "full_name": "A"}).status_code == 422
    assert client.post("/api/auth/register", json={"email": "a@x.com", "password": "allletters", "full_name": "A"}).status_code == 422
    ok = {"email": "a@x.com", "password": "Passw0rd1", "full_name": "A"}
    assert client.post("/api/auth/register", json=ok).status_code == 201
    assert client.post("/api/auth/register", json={**ok, "email": "A@X.com"}).status_code == 409


def test_login_generic_error_and_lockout(client, customer):
    for _ in range(5):
        r = client.post("/api/auth/login", json={"email": "cust@example.com", "password": "bad"})
        assert r.status_code == 401 and r.json()["detail"] == "Invalid email or password"
    # Locked now: even the right password is rejected with the same message
    r = client.post("/api/auth/login", json={"email": "cust@example.com", "password": "Customer123"})
    assert r.status_code == 401 and r.json()["detail"] == "Invalid email or password"
    unknown = client.post("/api/auth/login", json={"email": "nobody@example.com", "password": "x"})
    assert unknown.json()["detail"] == "Invalid email or password"


def test_login_rate_limit(client):
    from app.config import get_settings

    limit = get_settings().login_rate_limit_per_minute
    codes = [
        client.post("/api/auth/login", json={"email": "n@x.com", "password": "x"}).status_code
        for _ in range(limit + 2)
    ]
    assert codes[-1] == 429


def test_requires_auth(client):
    assert client.get("/api/areas").status_code == 401
    assert client.get("/api/areas", headers={"Authorization": "Bearer garbage"}).status_code == 401


def test_role_enforcement(client, admin, attendant, customer):
    assert client.get("/api/users", headers=attendant).status_code == 403
    assert client.get("/api/users", headers=customer).status_code == 403
    assert client.get("/api/reports/revenue", headers=attendant).status_code == 403
    assert client.get("/api/audit", headers=customer).status_code == 403
    assert client.post("/api/areas", headers=attendant, json={"name": "X", "capacity": 1}).status_code == 403
    assert client.post("/api/parking/entry", headers=customer, json={"plate": "AB1"}).status_code == 403
    assert client.get("/api/users", headers=admin).status_code == 200


def test_deactivated_user_rejected_immediately(client, admin, customer):
    uid = client.get("/api/auth/me", headers=customer).json()["id"]
    assert client.patch(f"/api/users/{uid}", headers=admin, json={"is_active": False}).status_code == 200
    assert client.get("/api/auth/me", headers=customer).status_code == 401


def test_expired_token_rejected(client):
    import jwt as pyjwt
    from app.config import get_settings

    s = get_settings()
    token = pyjwt.encode(
        {"sub": "1", "role": "ADMIN", "exp": datetime.utcnow() - timedelta(minutes=1)},
        s.jwt_secret,
        algorithm=s.jwt_algorithm,
    )
    assert client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"}).status_code == 401
