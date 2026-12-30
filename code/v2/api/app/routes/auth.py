"""Sign-in and current user."""

from fastapi import APIRouter

from app.dependencies import AppSettings, CurrentUser, DbSession
from app.schemas import LoginRequest, TokenResponse, UserOut
from app.services import auth

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=TokenResponse)
def login(data: LoginRequest, db: DbSession, settings: AppSettings):
    return auth.login(db, data.email, data.password, settings)


@router.get("/me", response_model=UserOut)
def me(user: CurrentUser):
    return user
