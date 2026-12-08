from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.models.user import User
from app.schemas.user_schemas import UserCreate

MANAGED_ROLES = ("staff", "delivery_partner")


def create_user(db: Session, data: UserCreate) -> User:
    email = data.email.lower()
    if db.scalar(select(User).where(User.email == email)):
        raise HTTPException(status.HTTP_409_CONFLICT, "Email already registered")
    user = User(
        name=data.name.strip(),
        email=email,
        phone=data.phone,
        password_hash=hash_password(data.password),
        role=data.role,
        is_active=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def set_active(db: Session, user_id: int, is_active: bool) -> User:
    user = db.get(User, user_id)
    if user is None or user.role not in MANAGED_ROLES:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "User not found")
    user.is_active = is_active
    db.commit()
    db.refresh(user)
    return user


def list_users(db: Session, role: str | None = None) -> list[User]:
    roles = (role,) if role in MANAGED_ROLES else MANAGED_ROLES
    return list(db.scalars(select(User).where(User.role.in_(roles)).order_by(User.id)))
