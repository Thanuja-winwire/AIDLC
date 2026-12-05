from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.errors import AppError, forbidden
from app.core.security import decode_token
from app.models.entities import User

bearer = HTTPBearer(auto_error=False)


def get_current_user(creds: HTTPAuthorizationCredentials | None = Depends(bearer), db: Session = Depends(get_db)) -> User:
    if creds is None:
        raise AppError(401, "UNAUTHENTICATED", "Authentication required")
    payload = decode_token(creds.credentials)
    try:
        user_id = int(payload.get("sub"))
    except (TypeError, ValueError):
        raise AppError(401, "UNAUTHENTICATED", "Invalid token")
    user = db.get(User, user_id)
    if not user:
        raise AppError(401, "UNAUTHENTICATED", "User no longer exists")
    if not user.is_active:
        raise forbidden("This account has been suspended")
    return user


def require_role(*roles: str):
    def dependency(user: User = Depends(get_current_user)) -> User:
        if user.role not in roles:
            raise forbidden()
        return user

    return dependency
