from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.schemas import LoginIn, Page, TokenOut, UserCreate, UserOut, UserUpdate
from app.security import get_current_user, require_admin
from app.services import auth_users

router = APIRouter(prefix="/api", tags=["auth"])


@router.post("/auth/login", response_model=TokenOut)
def login(body: LoginIn, db: Session = Depends(get_db)):
    return auth_users.login(db, body.email, body.password)


@router.get("/auth/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)):
    return user


@router.get("/users", response_model=Page[UserOut])
def list_users(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return auth_users.list_users(db, page, page_size)


@router.post("/users", response_model=UserOut, status_code=201)
def create_user(body: UserCreate, _admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    return auth_users.create_user(db, body)


@router.patch("/users/{user_id}", response_model=UserOut)
def update_user(
    user_id: int,
    body: UserUpdate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return auth_users.update_user(db, admin, user_id, body)
