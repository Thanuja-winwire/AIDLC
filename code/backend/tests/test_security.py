import pytest

from app.models import User
from app.security import create_token, decode_token, hash_password, validate_password, verify_password
from app.services import AppError


def test_password_hashing():
    h = hash_password("Secret123")
    assert h != "Secret123" and verify_password("Secret123", h) and not verify_password("wrong", h)


@pytest.mark.parametrize("pw", ["short1", "allletters", "12345678"])
def test_weak_passwords_rejected(pw):
    with pytest.raises(ValueError):
        validate_password(pw)


def test_token_roundtrip_and_expiry():
    user = User(id=7, email="a@b.co", password_hash="x", full_name="A", role="ADMIN")
    assert decode_token(create_token(user))["sub"] == "7"
    with pytest.raises(AppError):
        decode_token(create_token(user, minutes=-1))
    with pytest.raises(AppError):
        decode_token("not-a-token")
