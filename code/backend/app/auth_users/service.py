from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth_users.schemas import LoginIn, RegisterIn
from app.core.deps import INACTIVE_MESSAGES
from app.core.errors import AppError
from app.core.models import Role, User, UserStatus
from app.core.security import create_token, hash_password, verify_password


def register(db: Session, data: RegisterIn) -> User:
    email = data.email.lower()
    if db.scalar(select(User).where(User.email == email)):
        raise AppError(409, "EMAIL_EXISTS", "An account with this email already exists")
    status = UserStatus.ACTIVE if data.role == Role.VOLUNTEER else UserStatus.PENDING
    user = User(
        email=email,
        password_hash=hash_password(data.password),
        role=data.role,
        status=status,
        org_name=data.org_name,
        contact_name=data.contact_name,
        phone=data.phone,
        address=data.address,
    )
    db.add(user)
    db.commit()
    return user


def login(db: Session, data: LoginIn) -> tuple[str, User]:
    user = db.scalar(select(User).where(User.email == data.email.lower()))
    if user is None or not verify_password(data.password, user.password_hash):
        raise AppError(401, "UNAUTHORIZED", "Incorrect email or password")
    if user.status != UserStatus.ACTIVE:
        raise AppError(403, "ACCOUNT_INACTIVE", INACTIVE_MESSAGES[user.status])
    return create_token(str(user.id), user.role.value), user


def seed_admin(db: Session, email: str, password: str) -> None:
    if db.scalar(select(User).where(User.role == Role.ADMIN)):
        return
    db.add(
        User(
            email=email.lower(),
            password_hash=hash_password(password),
            role=Role.ADMIN,
            status=UserStatus.ACTIVE,
            contact_name="Platform Admin",
        )
    )
    db.commit()
