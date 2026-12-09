"""US-1: Register and sign in."""
import pytest

REGISTER = "/api/auth/register"
LOGIN = "/api/auth/login"
ME = "/api/auth/me"


def _payload(**over):
    data = {
        "email": "new@example.com",
        "password": "Password1!",
        "full_name": "New Person",
        "role": "learner",
    }
    data.update(over)
    return data


# --- US1-AC1: registration -------------------------------------------------

@pytest.mark.parametrize("role", ["learner", "instructor", "admin"])
def test_us1_ac1_register_creates_account_with_role(client, role):
    res = client.post(REGISTER, json=_payload(role=role))
    assert res.status_code == 201
    body = res.json()
    assert body["email"] == "new@example.com"
    assert body["role"] == role
    assert "password" not in body and "password_hash" not in body


def test_us1_ac1_password_is_stored_hashed(client, db):
    from app.models import User

    client.post(REGISTER, json=_payload())
    user = db.query(User).filter_by(email="new@example.com").one()
    assert user.password_hash != "Password1!"


def test_us1_ac1_duplicate_email_rejected_case_insensitively(client):
    assert client.post(REGISTER, json=_payload()).status_code == 201
    res = client.post(REGISTER, json=_payload(email="NEW@Example.com"))
    assert res.status_code == 409
    assert "detail" in res.json()


@pytest.mark.parametrize(
    "override",
    [
        {"email": "not-an-email"},
        {"password": "short"},
        {"full_name": "   "},
        {"role": "superuser"},
    ],
)
def test_us1_ac1_invalid_input_returns_422(client, override):
    assert client.post(REGISTER, json=_payload(**override)).status_code == 422


# --- US1-AC2: sign in ------------------------------------------------------

def test_us1_ac2_login_returns_token_and_user(client, make_user):
    make_user(email="a@example.com", password="Password1!", role="instructor")
    res = client.post(LOGIN, json={"email": "a@example.com", "password": "Password1!"})
    assert res.status_code == 200
    body = res.json()
    assert body["access_token"]
    assert body["token_type"] == "bearer"
    assert body["user"]["role"] == "instructor"


def test_us1_ac2_wrong_password_returns_401(client, make_user):
    make_user(email="a@example.com")
    res = client.post(LOGIN, json={"email": "a@example.com", "password": "Wrong-pass1"})
    assert res.status_code == 401
    assert "detail" in res.json()


def test_us1_ac2_unknown_email_returns_401(client):
    res = client.post(LOGIN, json={"email": "ghost@example.com", "password": "Password1!"})
    assert res.status_code == 401


def test_us1_ac2_deactivated_account_returns_401(client, make_user):
    make_user(email="off@example.com", is_active=False)
    res = client.post(LOGIN, json={"email": "off@example.com", "password": "Password1!"})
    assert res.status_code == 401


# --- US1-AC3: token session with a role ------------------------------------

def test_us1_ac3_register_login_me_round_trip(client):
    client.post(REGISTER, json=_payload(role="admin"))
    token = client.post(LOGIN, json={"email": "new@example.com", "password": "Password1!"}).json()[
        "access_token"
    ]
    res = client.get(ME, headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200
    assert res.json()["email"] == "new@example.com"
    assert res.json()["role"] == "admin"


def test_us1_ac3_me_requires_token(client):
    assert client.get(ME).status_code == 401


def test_us1_ac3_me_rejects_invalid_token(client):
    res = client.get(ME, headers={"Authorization": "Bearer not-a-real-token"})
    assert res.status_code == 401


def test_us1_ac3_me_with_helper_token(client, make_user, auth_header):
    user = make_user(role="learner")
    res = client.get(ME, headers=auth_header(user))
    assert res.status_code == 200
    assert res.json()["role"] == "learner"
