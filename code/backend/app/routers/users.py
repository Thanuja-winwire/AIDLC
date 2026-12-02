from typing import Optional

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.deps import get_db, require_admin, require_staff
from app.models import Role, User
from app.schemas import UserCreate, UserOut, UserUpdate
from app.services import auth_service

router = APIRouter(prefix="/users", tags=["users"])


@router.get("", response_model=list[UserOut])
def list_users(
    role: Optional[Role] = None, db: Session = Depends(get_db),
    user: User = Depends(require_staff),
):
    # Attendants may only look up customers (needed to register vehicles for them).
    if user.role == Role.attendant:
        role = Role.customer
    return auth_service.list_users(db, role)


@router.post("", response_model=UserOut, status_code=201)
def create_user(data: UserCreate, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    return auth_service.create_user(db, data)


@router.patch("/{user_id}", response_model=UserOut)
def update_user(
    user_id: int, data: UserUpdate, db: Session = Depends(get_db),
    actor: User = Depends(require_admin),
):
    return auth_service.update_user(db, actor, user_id, data)
