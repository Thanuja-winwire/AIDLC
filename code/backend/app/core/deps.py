import uuid

from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.core.errors import AppError, forbidden
from app.core.models import Role, User, UserStatus
from app.core.security import decode_token

bearer = HTTPBearer(auto_error=False)

INACTIVE_MESSAGES = {
    UserStatus.PENDING: "Your account is awaiting admin approval.",
    UserStatus.REJECTED: "Your registration was not approved.",
    UserStatus.DEACTIVATED: "Your account has been deactivated.",
}


def get_current_user(
    creds: HTTPAuthorizationCredentials | None = Depends(bearer),
    db: Session = Depends(get_db),
) -> User:
    if creds is None:
        raise AppError(401, "UNAUTHORIZED", "Authentication required")
    payload = decode_token(creds.credentials)
    if not payload:
        raise AppError(401, "UNAUTHORIZED", "Invalid or expired token")
    try:
        user_id = uuid.UUID(payload["sub"])
    except (KeyError, ValueError):
        raise AppError(401, "UNAUTHORIZED", "Invalid token")
    user = db.get(User, user_id)
    if user is None:
        raise AppError(401, "UNAUTHORIZED", "Account not found")
    if user.status != UserStatus.ACTIVE:
        raise AppError(403, "ACCOUNT_INACTIVE", INACTIVE_MESSAGES.get(user.status, "Account inactive"))
    return user


def require_roles(*roles: Role):
    def dependency(user: User = Depends(get_current_user)) -> User:
        if user.role not in roles:
            raise forbidden("Your role cannot perform this action")
        return user

    return dependency
