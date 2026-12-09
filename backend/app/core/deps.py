from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.errors import AppError
from app.core.security import decode_access_token
from app.models import User

ROLES = ("learner", "instructor", "admin")

_bearer = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(_bearer),
    db: Session = Depends(get_db),
) -> User:
    """Resolve the signed-in user from the bearer token, or fail with 401."""
    if credentials is None or not credentials.credentials:
        raise AppError(401, "Not authenticated")
    payload = decode_access_token(credentials.credentials)
    if payload is None:
        raise AppError(401, "Invalid or expired token")
    try:
        user_id = int(payload.get("sub", ""))
    except (TypeError, ValueError):
        raise AppError(401, "Invalid or expired token")
    user = db.get(User, user_id)
    if user is None or not user.is_active:
        raise AppError(401, "Invalid or expired token")
    return user


def require_role(*allowed: str):
    """Dependency factory: 401 without a valid token, 403 when the role is not allowed."""

    def checker(user: User = Depends(get_current_user)) -> User:
        if user.role not in allowed:
            raise AppError(403, "You do not have permission to perform this action")
        return user

    return checker
