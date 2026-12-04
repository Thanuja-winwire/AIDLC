from datetime import datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import get_settings
from app.models import PasswordResetToken, User, utcnow
from app.security import (
    generate_reset_token,
    hash_password,
    hash_token,
    verify_password,
)
from app.services import email_service


class EmailAlreadyRegistered(Exception):
    pass


class InvalidCredentials(Exception):
    pass


class InvalidResetTokenError(Exception):
    """Raised when a reset token is unknown, already used, or expired."""


def normalize_email(email: str) -> str:
    return email.strip().lower()


def _as_utc(value: datetime) -> datetime:
    # SQLite returns naive datetimes; they were stored as UTC.
    return value if value.tzinfo else value.replace(tzinfo=timezone.utc)


def register_user(db: Session, email: str, password: str) -> User:
    email = normalize_email(email)
    if db.scalar(select(User).where(User.email == email)):
        raise EmailAlreadyRegistered()
    user = User(email=email, password_hash=hash_password(password))
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def authenticate(db: Session, email: str, password: str) -> User:
    user = db.scalar(select(User).where(User.email == normalize_email(email)))
    if user is None or not verify_password(password, user.password_hash):
        raise InvalidCredentials()
    return user


def request_password_reset(db: Session, email: str) -> None:
    """Create a single-use token and email it. Does nothing observable for unknown emails."""
    user = db.scalar(select(User).where(User.email == normalize_email(email)))
    if user is None:
        return

    token = generate_reset_token()
    expires = utcnow() + timedelta(minutes=get_settings().reset_token_ttl_minutes)
    db.add(PasswordResetToken(user_id=user.id, token_hash=hash_token(token), expires_at=expires))
    db.commit()
    email_service.send_reset_email(user.email, token)


def reset_password(db: Session, token: str, new_password: str) -> None:
    record = db.scalar(
        select(PasswordResetToken).where(PasswordResetToken.token_hash == hash_token(token))
    )
    if record is None or record.used:
        raise InvalidResetTokenError("This reset link is invalid or has already been used.")
    if _as_utc(record.expires_at) <= utcnow():
        raise InvalidResetTokenError("This reset link has expired. Please request a new one.")

    record.user.password_hash = hash_password(new_password)
    record.used = True
    db.commit()
