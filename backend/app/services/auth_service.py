from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.security import hash_password, verify_password
from app.models.user import User


class DuplicateEmailError(Exception):
    """Raised when registering an email that already exists."""


class InvalidCredentialsError(Exception):
    """Raised when email/password do not match an active user."""


def _normalize(email: str) -> str:
    return email.strip().lower()


def register_customer(db: Session, name: str, email: str, password: str) -> User:
    """Create a customer account. The role is always 'customer'."""
    email = _normalize(email)
    if db.scalar(select(User).where(User.email == email)) is not None:
        raise DuplicateEmailError(email)
    user = User(name=name.strip(), email=email, password_hash=hash_password(password), role="customer")
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise DuplicateEmailError(email)
    db.refresh(user)
    return user


def authenticate(db: Session, email: str, password: str) -> User:
    user = db.scalar(select(User).where(User.email == _normalize(email)))
    if user is None or not user.is_active or not verify_password(password, user.password_hash):
        raise InvalidCredentialsError()
    return user
