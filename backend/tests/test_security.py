from datetime import datetime, timedelta, timezone

import jwt

from app.config import Settings, settings
from app.security import (
    ALGORITHM,
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password,
)

CREDS = {"email": "sam@example.com", "password": "correct-horse"}


def test_us1_ac2_hash_password_verifies_and_is_salted():
    h1 = hash_password("correct-horse")
    h2 = hash_password("correct-horse")
    assert h1 != h2
    assert verify_password("correct-horse", h1) is True
    assert verify_password("wrong-horse", h1) is False


def test_us1_ac4_verify_password_with_malformed_hash_is_false():
    assert verify_password("anything", "not-a-bcrypt-hash") is False


def test_us1_ac3_access_token_round_trip():
    assert decode_access_token(create_access_token(42)) == 42


def test_us1_ac5_decode_rejects_garbage_and_bad_subject():
    assert decode_access_token("garbage") is None
    bad_sub = jwt.encode(
        {"sub": "abc", "exp": datetime.now(timezone.utc) + timedelta(minutes=5)},
        settings.jwt_secret,
        algorithm=ALGORITHM,
    )
    assert decode_access_token(bad_sub) is None
    no_sub = jwt.encode(
        {"exp": datetime.now(timezone.utc) + timedelta(minutes=5)},
        settings.jwt_secret,
        algorithm=ALGORITHM,
    )
    assert decode_access_token(no_sub) is None


def test_us1_ac5_expired_token_is_rejected(client):
    expired = jwt.encode(
        {"sub": "1", "exp": datetime.now(timezone.utc) - timedelta(minutes=1)},
        settings.jwt_secret,
        algorithm=ALGORITHM,
    )
    assert decode_access_token(expired) is None
    client.cookies.set("access_token", expired)
    assert client.get("/api/auth/me").status_code == 401


def test_us1_ac5_valid_token_for_deleted_user_is_rejected(client):
    client.cookies.set("access_token", create_access_token(9999))
    assert client.get("/api/auth/me").status_code == 401


def test_us1_ac1_cors_origin_list_parses_values():
    s = Settings(cors_origins="http://a.test, http://b.test,,")
    assert s.cors_origin_list == ["http://a.test", "http://b.test"]


def test_us1_ac3_login_then_me_returns_same_user(client):
    reg = client.post("/api/auth/register", json=CREDS).json()
    client.post("/api/auth/logout")
    assert client.get("/api/auth/me").status_code == 401
    assert client.post("/api/auth/login", json=CREDS).status_code == 200
    assert client.get("/api/auth/me").json()["id"] == reg["id"]
