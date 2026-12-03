from sqlalchemy import select

from app.database import SessionLocal
from app.models import User

CREDS = {"email": "alex@example.com", "password": "correct-horse"}


def test_us1_ac1_register_creates_account_and_signs_in(client):
    r = client.post("/api/auth/register", json=CREDS)
    assert r.status_code == 201
    assert r.json()["email"] == CREDS["email"]
    assert "password" not in r.json() and "password_hash" not in r.json()
    assert client.get("/api/auth/me").status_code == 200


def test_us1_ac1_register_normalizes_email_case(client):
    r = client.post(
        "/api/auth/register", json={"email": "Alex@Example.COM", "password": "correct-horse"}
    )
    assert r.status_code == 201
    assert r.json()["email"] == "alex@example.com"


def test_us1_ac2_duplicate_email_rejected(client):
    client.post("/api/auth/register", json=CREDS)
    r = client.post(
        "/api/auth/register", json={"email": "ALEX@example.com", "password": "another-pass1"}
    )
    assert r.status_code == 409


def test_us1_ac2_invalid_email_and_short_password_rejected(client):
    assert client.post(
        "/api/auth/register", json={"email": "nope", "password": "correct-horse"}
    ).status_code == 422
    assert client.post(
        "/api/auth/register", json={"email": "a@b.co", "password": "short"}
    ).status_code == 422


def test_us1_ac2_password_is_stored_hashed(client):
    client.post("/api/auth/register", json=CREDS)
    with SessionLocal() as db:
        user = db.scalar(select(User).where(User.email == CREDS["email"]))
    assert user.password_hash != CREDS["password"]
    assert user.password_hash.startswith("$2")


def test_us1_ac3_login_success_sets_httponly_cookie(client):
    client.post("/api/auth/register", json=CREDS)
    client.cookies.clear()
    r = client.post("/api/auth/login", json=CREDS)
    assert r.status_code == 200
    assert r.json()["email"] == CREDS["email"]
    set_cookie = r.headers["set-cookie"].lower()
    assert "access_token=" in set_cookie and "httponly" in set_cookie
    assert client.get("/api/auth/me").status_code == 200


def test_us1_ac3_login_is_case_insensitive_on_email(client):
    client.post("/api/auth/register", json=CREDS)
    client.cookies.clear()
    r = client.post("/api/auth/login", json={"email": "ALEX@example.com", "password": CREDS["password"]})
    assert r.status_code == 200


def test_us1_ac4_wrong_password_and_unknown_email_get_same_error(client):
    client.post("/api/auth/register", json=CREDS)
    client.cookies.clear()
    wrong = client.post("/api/auth/login", json={**CREDS, "password": "wrong-password"})
    unknown = client.post(
        "/api/auth/login", json={"email": "ghost@example.com", "password": "whatever1"}
    )
    assert wrong.status_code == unknown.status_code == 401
    assert wrong.json() == unknown.json()
    assert client.get("/api/auth/me").status_code == 401


def test_us1_ac5_logout_clears_session(client):
    client.post("/api/auth/register", json=CREDS)
    assert client.get("/api/auth/me").status_code == 200
    r = client.post("/api/auth/logout")
    assert r.status_code == 204
    assert client.get("/api/auth/me").status_code == 401


def test_us1_ac5_me_requires_authentication(client):
    assert client.get("/api/auth/me").status_code == 401


def test_us1_ac5_tampered_token_rejected(client):
    client.cookies.set("access_token", "not-a-real-token")
    assert client.get("/api/auth/me").status_code == 401
