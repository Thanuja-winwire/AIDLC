from datetime import date, timedelta

from app.models import Expense, User
from app.security import create_access_token

PASSWORD = "correct-horse"


def _register(client, email="alex@example.com", password=PASSWORD):
    return client.post("/api/auth/register", json={"email": email, "password": password})


def _login(client, email="alex@example.com", password=PASSWORD):
    return client.post("/api/auth/login", json={"email": email, "password": password})


def _headers(client, email):
    _register(client, email)
    token = _login(client, email).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_us1_ac1_register_creates_account_with_hashed_password(client, db_session):
    r = _register(client)
    assert r.status_code == 201
    assert r.json()["email"] == "alex@example.com"
    assert "password" not in r.json() and "password_hash" not in r.json()
    stored = db_session.query(User).one()
    assert stored.password_hash != PASSWORD


def test_us1_ac2_duplicate_email_rejected(client):
    _register(client)
    r = _register(client, email="ALEX@example.com")
    assert r.status_code == 409
    assert r.json()["detail"] == "Email already registered"


def test_us1_ac2_short_password_rejected(client):
    r = _register(client, password="short")
    assert r.status_code == 422


def test_us1_ac3_login_returns_token_that_works(client):
    _register(client)
    r = _login(client)
    assert r.status_code == 200
    token = r.json()["access_token"]
    me = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    assert me.json()["email"] == "alex@example.com"


def test_us1_ac4_wrong_credentials_give_same_generic_error(client):
    _register(client)
    wrong_pw = _login(client, password="wrong-password")
    unknown = _login(client, email="nobody@example.com")
    assert wrong_pw.status_code == unknown.status_code == 401
    assert wrong_pw.json()["detail"] == unknown.json()["detail"] == "Invalid email or password"


def test_us1_ac5_missing_invalid_and_expired_tokens_get_401(client):
    _register(client)
    assert client.get("/api/auth/me").status_code == 401
    bad = {"Authorization": "Bearer not-a-token"}
    assert client.get("/api/auth/me", headers=bad).status_code == 401
    user_id = client.get(
        "/api/auth/me", headers=_headers(client, "alex@example.com")
    ).json()["id"]
    expired = create_access_token(user_id, expires_delta=timedelta(seconds=-5))
    r = client.get("/api/auth/me", headers={"Authorization": f"Bearer {expired}"})
    assert r.status_code == 401


def test_us1_ac6_user_cannot_read_or_modify_another_users_expense(client, db_session):
    a_headers = _headers(client, "a@example.com")
    b_headers = _headers(client, "b@example.com")
    a = db_session.query(User).filter_by(email="a@example.com").one()
    exp = Expense(
        user_id=a.id, amount=12.5, category="Food", description="", spent_on=date.today()
    )
    db_session.add(exp)
    db_session.commit()
    path = f"/test-only/expenses/{exp.id}"

    assert client.get(path, headers=a_headers).status_code == 200
    assert client.get(path, headers=b_headers).status_code == 404
    assert client.delete(path, headers=b_headers).status_code == 404
    assert db_session.get(Expense, exp.id) is not None
    assert client.get(path).status_code == 401
