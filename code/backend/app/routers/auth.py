from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..config import get_settings
from ..database import get_db
from ..models import Role, User, utcnow
from ..schemas import LoginIn, RegisterIn, TokenOut, UserOut
from ..security import (
    create_access_token,
    enforce_login_rate_limit,
    get_current_user,
    hash_password,
    verify_password,
)
from ..services.audit import log_audit

router = APIRouter(prefix="/auth", tags=["auth"])

_GENERIC = "Invalid email or password"


@router.post("/register", response_model=UserOut, status_code=201)
def register(data: RegisterIn, db: Session = Depends(get_db)):
    email = data.email.lower()
    if db.scalar(select(User.id).where(User.email == email)):
        raise HTTPException(status.HTTP_409_CONFLICT, "Email already registered")
    user = User(
        email=email,
        password_hash=hash_password(data.password),
        full_name=data.full_name.strip(),
        role=Role.CUSTOMER,
    )
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, "Email already registered")
    return user


@router.post("/login", response_model=TokenOut, dependencies=[Depends(enforce_login_rate_limit)])
def login(data: LoginIn, db: Session = Depends(get_db)):
    s = get_settings()
    now = utcnow()
    user = db.scalar(select(User).where(User.email == data.email.lower()))
    fail = HTTPException(status.HTTP_401_UNAUTHORIZED, _GENERIC)  # BR-5: always generic
    if user is None or not user.is_active:
        raise fail
    if user.locked_until and user.locked_until > now:
        raise fail
    if not verify_password(data.password, user.password_hash):
        user.failed_login_count += 1
        if user.failed_login_count >= s.login_max_failures:
            user.locked_until = now + timedelta(minutes=s.login_lock_minutes)
            user.failed_login_count = 0
        db.commit()
        raise fail
    user.failed_login_count = 0
    user.locked_until = None
    log_audit(db, user.id, "LOGIN", "User", user.id)
    db.commit()
    return TokenOut(access_token=create_access_token(user), user=UserOut.model_validate(user))


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)):
    return user
