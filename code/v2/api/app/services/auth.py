"""Sign-in and token resolution (BR-01, BR-02)."""

from functools import lru_cache

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import Settings
from app.errors import AppError, not_authenticated
from app.models import User
from app.schemas import TokenResponse, UserOut
from app.security import (
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password,
)


@lru_cache
def _placeholder_hash() -> str:
    return hash_password("placeholder-password")


def login(db: Session, email: str, password: str, settings: Settings) -> TokenResponse:
    user = db.scalar(select(User).where(User.email == email.strip().lower()))
    # A hash is checked even for an unknown email, so timing does not reveal accounts.
    password_matches = verify_password(
        password, user.password_hash if user else _placeholder_hash()
    )
    if user is None or not password_matches or not user.is_active:
        raise AppError(401, "invalid_credentials", "Incorrect email or password.")
    return TokenResponse(
        access_token=create_access_token(user.id, settings),
        user=UserOut.model_validate(user),
    )


def get_current_user(db: Session, token: str, settings: Settings) -> User:
    user = db.get(User, decode_access_token(token, settings))
    if user is None or not user.is_active:
        raise not_authenticated()
    return user
