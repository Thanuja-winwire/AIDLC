import uuid

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.admin import service
from app.auth_users.schemas import UserOut
from app.core.db import get_db
from app.core.deps import require_roles
from app.core.models import Role, User, UserStatus

router = APIRouter(prefix="/admin", tags=["admin"])
admin_only = require_roles(Role.ADMIN)


class DashboardOut(BaseModel):
    completed_donations: int
    completed_quantity: float
    active_listings: int
    open_deliveries: int
    pending_users: int


@router.get("/dashboard", response_model=DashboardOut)
def dashboard(_: User = Depends(admin_only), db: Session = Depends(get_db)):
    return service.dashboard(db)


@router.get("/users", response_model=list[UserOut])
def users(
    status: UserStatus | None = None,
    role: Role | None = None,
    _: User = Depends(admin_only),
    db: Session = Depends(get_db),
):
    return service.list_users(db, status, role)


@router.post("/users/{user_id}/approve", response_model=UserOut)
def approve(user_id: uuid.UUID, _: User = Depends(admin_only), db: Session = Depends(get_db)):
    return service.approve(db, user_id)


@router.post("/users/{user_id}/reject", response_model=UserOut)
def reject(user_id: uuid.UUID, _: User = Depends(admin_only), db: Session = Depends(get_db)):
    return service.reject(db, user_id)


@router.post("/users/{user_id}/deactivate", response_model=UserOut)
def deactivate(user_id: uuid.UUID, admin: User = Depends(admin_only), db: Session = Depends(get_db)):
    return service.deactivate(db, admin, user_id)
