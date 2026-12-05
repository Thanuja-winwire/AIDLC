from typing import Optional

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.entities import User
from app.routers.deps import require_role
from app.schemas.api import UserOut
from app.services import admin_service

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/users", response_model=list[UserOut])
def list_users(role: Optional[str] = None, status: Optional[str] = None, _: User = Depends(require_role("admin")), db: Session = Depends(get_db)):
    return admin_service.list_users(db, role, status)


@router.post("/users/{user_id}/suspend", response_model=UserOut)
def suspend(user_id: int, admin: User = Depends(require_role("admin")), db: Session = Depends(get_db)):
    return admin_service.set_user_active(db, admin, user_id, False)


@router.post("/users/{user_id}/reactivate", response_model=UserOut)
def reactivate(user_id: int, admin: User = Depends(require_role("admin")), db: Session = Depends(get_db)):
    return admin_service.set_user_active(db, admin, user_id, True)


@router.get("/overview")
def overview(_: User = Depends(require_role("admin")), db: Session = Depends(get_db)):
    return admin_service.overview(db)
