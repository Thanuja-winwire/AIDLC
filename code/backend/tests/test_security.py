from datetime import datetime, timedelta, timezone

import jwt
import pytest

from app.config import get_settings
from app.models import Role, User
from app.schemas import validate_password_strength
from app.security import create_access_token, decode_token, hash_password, verify_password


def test_password_hashing():
    h = hash_password("Secret123")
    assert h != "Secret123" and verify_password("Secret123", h) and not verify_password("wrong", h)


@pytest.mark.parametrize("pw", ["short1", "allletters", "12345678"])
def test_weak_passwords_rejected(pw):
    with pytest.raises(ValueError):
        validate_password_strength(pw)


def test_token_roundtrip_and_expiry():
    user = User(id=7, email="a@b.co", password_hash="x", full_name="A", role=Role.ADMIN)
    assert decode_token(create_access_token(user))["sub"] == "7"
    s = get_settings()
    expired = jwt.encode(
        {"sub": "7", "role": "ADMIN", "exp": datetime.now(timezone.utc) - timedelta(minutes=1)},
        s.jwt_secret,
        algorithm=s.jwt_algorithm,
    )
    with pytest.raises(jwt.PyJWTError):
        decode_token(expired)
    with pytest.raises(jwt.PyJWTError):
        decode_token("not-a-token")
