from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.errors import AppError
from app.core.security import create_access_token, hash_password, verify_password
from app.models.entities import User
from app.schemas.api import LoginIn, RegisterIn


def register(db: Session, data: RegisterIn) -> User:
    email = data.email.strip().lower()
    if db.scalar(select(User).where(User.email == email)):
        raise AppError(409, "EMAIL_TAKEN", "An account with this email already exists")
    user = User(email=email, password_hash=hash_password(data.password), full_name=data.full_name, role=data.role, is_active=True)
    db.add(user)
    db.commit()
    return user


def login(db: Session, data: LoginIn) -> dict:
    user = db.scalar(select(User).where(User.email == data.email.strip().lower()))
    if not user or not verify_password(data.password, user.password_hash):
        raise AppError(401, "UNAUTHENTICATED", "Incorrect email or password")
    if not user.is_active:
        raise AppError(403, "FORBIDDEN", "This account has been suspended")
    return {"access_token": create_access_token(user.id, user.role), "token_type": "bearer", "user": user}
