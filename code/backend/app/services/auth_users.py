from fastapi import HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models import User
from app.schemas import TokenOut, UserCreate, UserOut, UserUpdate
from app.security import create_access_token, hash_password, verify_password
from app.services import paginate


def login(db: Session, email: str, password: str) -> TokenOut:
    user = db.query(User).filter(func.lower(User.email) == email.strip().lower()).first()
    if user is None or not user.is_active or not verify_password(password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return TokenOut(access_token=create_access_token(user.id), user=UserOut.model_validate(user))


def list_users(db: Session, page: int, page_size: int) -> dict:
    return paginate(db.query(User).order_by(User.id), page, page_size, UserOut.model_validate)


def _email_taken(db: Session, email: str, exclude_id: int = None) -> bool:
    q = db.query(User).filter(func.lower(User.email) == email.lower())
    if exclude_id is not None:
        q = q.filter(User.id != exclude_id)
    return q.first() is not None


def create_user(db: Session, data: UserCreate) -> User:
    if _email_taken(db, data.email):
        raise HTTPException(status_code=409, detail="Email already in use")
    user = User(
        name=data.name.strip(),
        email=data.email.lower(),
        password_hash=hash_password(data.password),
        role=data.role,
        is_active=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def update_user(db: Session, actor: User, user_id: int, data: UserUpdate) -> User:
    user = db.get(User, user_id)
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    values = data.model_dump(exclude_unset=True)
    if user.id == actor.id:
        if values.get("is_active") is False:
            raise HTTPException(status_code=400, detail="You cannot deactivate yourself")
        if "role" in values and values["role"] != "admin":
            raise HTTPException(status_code=400, detail="You cannot change your own role")
    if "email" in values and values["email"] is not None:
        if _email_taken(db, values["email"], exclude_id=user.id):
            raise HTTPException(status_code=409, detail="Email already in use")
        user.email = values["email"].lower()
    if values.get("name") is not None:
        user.name = values["name"].strip()
    if values.get("password") is not None:
        user.password_hash = hash_password(values["password"])
    if values.get("role") is not None:
        user.role = values["role"]
    if values.get("is_active") is not None:
        user.is_active = values["is_active"]
    db.commit()
    db.refresh(user)
    return user


def get_active_user_or_400(db: Session, user_id: int) -> User:
    user = db.get(User, user_id)
    if user is None or not user.is_active:
        raise HTTPException(status_code=400, detail="Owner must be an existing active user")
    return user
