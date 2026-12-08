from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_role
from app.schemas.user_schemas import UserActiveUpdate, UserCreate, UserOut
from app.services import user_service

router = APIRouter(
    prefix="/users", tags=["users"], dependencies=[Depends(require_role("admin"))]
)

_AUTH = {401: {"description": "Not authenticated"}, 403: {"description": "Admin only"}}


@router.post(
    "",
    response_model=UserOut,
    status_code=status.HTTP_201_CREATED,
    summary="Create a staff or delivery partner account (admin)",
    responses={**_AUTH, 409: {"description": "Email already registered"}},
)
def create_user(body: UserCreate, db: Session = Depends(get_db)):
    return user_service.create_user(db, body)


@router.patch(
    "/{user_id}",
    response_model=UserOut,
    summary="Activate or deactivate an account (admin)",
    responses={**_AUTH, 404: {"description": "User not found"}},
)
def update_user(user_id: int, body: UserActiveUpdate, db: Session = Depends(get_db)):
    return user_service.set_active(db, user_id, body.is_active)


@router.get(
    "",
    response_model=list[UserOut],
    summary="List staff and delivery partners (admin)",
    responses=_AUTH,
)
def list_users(role: str | None = None, db: Session = Depends(get_db)):
    return user_service.list_users(db, role)
