from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Role, User
from ..schemas import UserCreate, UserOut, UserUpdate
from ..security import hash_password, require_roles
from ..services import AppError, audit

router = APIRouter(prefix="/users", tags=["users"])
admin_only = require_roles(Role.ADMIN)


@router.get("", response_model=list[UserOut])
def list_users(role: str | None = None, db: Session = Depends(get_db), _: User = Depends(admin_only)):
    q = db.query(User)
    if role:
        q = q.filter(User.role == role)
    return q.order_by(User.id).all()


@router.post("", response_model=UserOut, status_code=201)
def create_user(data: UserCreate, db: Session = Depends(get_db), admin: User = Depends(admin_only)):
    if db.query(User).filter(User.email == data.email).first():
        raise AppError(409, "CONFLICT", "Email is already registered")
    user = User(email=data.email, password_hash=hash_password(data.password), full_name=data.full_name,
                role=data.role)
    db.add(user)
    db.flush()
    audit.log(db, admin.id, "USER_CREATE", "User", user.id, {"email": user.email, "role": user.role})
    db.commit()
    return user


@router.patch("/{user_id}", response_model=UserOut)
def update_user(user_id: int, data: UserUpdate, db: Session = Depends(get_db), admin: User = Depends(admin_only)):
    user = db.get(User, user_id)
    if user is None:
        raise AppError(404, "NOT_FOUND", "User not found")
    changes = data.model_dump(exclude_unset=True)
    if user.id == admin.id and (changes.get("is_active") is False or
                                ("role" in changes and changes["role"] != Role.ADMIN)):
        raise AppError(409, "CONFLICT", "You cannot deactivate or demote your own account")
    if "password" in changes and changes["password"]:
        user.password_hash = hash_password(changes.pop("password"))
        user.failed_login_count, user.locked_until = 0, None
    else:
        changes.pop("password", None)
    for k, v in changes.items():
        if v is not None:
            setattr(user, k, v)
    action = "USER_DEACTIVATE" if changes.get("is_active") is False else "USER_UPDATE"
    audit.log(db, admin.id, action, "User", user.id, {k: v for k, v in changes.items()})
    db.commit()
    return user
