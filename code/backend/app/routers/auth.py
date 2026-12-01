from datetime import timedelta

from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session

from ..config import settings
from ..database import get_db
from ..models import Role, User, utcnow
from ..schemas import LoginIn, RegisterIn, TokenOut, UserOut
from ..security import create_token, get_current_user, hash_password, login_limiter, verify_password
from ..services import AppError, audit

router = APIRouter(prefix="/auth", tags=["auth"])
GENERIC = "Invalid email or password"


@router.post("/register", response_model=UserOut, status_code=201)
def register(data: RegisterIn, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == data.email).first():
        raise AppError(409, "CONFLICT", "Email is already registered")
    user = User(email=data.email, password_hash=hash_password(data.password), full_name=data.full_name,
                role=Role.CUSTOMER)
    db.add(user)
    db.commit()
    return user


@router.post("/login", response_model=TokenOut)
def login(data: LoginIn, request: Request, db: Session = Depends(get_db)):
    login_limiter.check(request.client.host if request.client else "unknown")
    user = db.query(User).filter(User.email == data.email.strip().lower()).first()
    now = utcnow()
    if user is None:
        verify_password(data.password, "$2b$12$" + "x" * 53)  # keep timing similar
        raise AppError(401, "UNAUTHENTICATED", GENERIC)
    if user.locked_until and user.locked_until > now:
        raise AppError(401, "UNAUTHENTICATED", GENERIC)
    if not user.is_active or not verify_password(data.password, user.password_hash):
        if user.is_active:
            user.failed_login_count = (user.failed_login_count or 0) + 1
            if user.failed_login_count >= settings.max_failed_logins:
                user.locked_until = now + timedelta(minutes=settings.lockout_minutes)
                user.failed_login_count = 0
                audit.log(db, user.id, "ACCOUNT_LOCKED", "User", user.id)
            db.commit()
        raise AppError(401, "UNAUTHENTICATED", GENERIC)
    user.failed_login_count = 0
    user.locked_until = None
    db.commit()
    return TokenOut(access_token=create_token(user), user=user)


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)):
    return user
