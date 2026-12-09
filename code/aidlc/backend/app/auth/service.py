from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.auth.schemas import RegisterRequest
from app.core.errors import AppError
from app.core.security import create_access_token, hash_password, verify_password
from app.models import User


def _find_by_email(db: Session, email: str) -> User | None:
    return db.scalar(select(User).where(func.lower(User.email) == email.lower()))


def register_user(db: Session, data: RegisterRequest) -> User:
    if _find_by_email(db, data.email) is not None:
        raise AppError(409, "An account with this email already exists")
    user = User(
        email=data.email.lower(),
        full_name=data.full_name,
        password_hash=hash_password(data.password),
        role=data.role,
        is_active=True,
    )
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise AppError(409, "An account with this email already exists")
    db.refresh(user)
    return user


def authenticate(db: Session, email: str, password: str) -> tuple[User, str]:
    user = _find_by_email(db, email)
    if user is None or not verify_password(password, user.password_hash):
        raise AppError(401, "Incorrect email or password")
    if not user.is_active:
        raise AppError(401, "This account has been deactivated")
    return user, create_access_token(user.id, user.role)
