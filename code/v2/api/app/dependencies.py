"""Access guards shared by the routes."""

from collections.abc import Callable
from typing import Annotated

from fastapi import Depends, Path
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.config import Settings, get_settings
from app.database import get_db
from app.errors import AppError, not_authenticated
from app.models import Role, User
from app.schemas import MAX_ID
from app.services import auth

bearer = HTTPBearer(auto_error=False)

DbSession = Annotated[Session, Depends(get_db)]
AppSettings = Annotated[Settings, Depends(get_settings)]
# No lower bound: unknown ids must reach the service, which decides the response.
PathId = Annotated[int, Path(le=MAX_ID, ge=-MAX_ID)]


def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)],
    db: DbSession,
    settings: AppSettings,
) -> User:
    if credentials is None:
        raise not_authenticated()
    return auth.get_current_user(db, credentials.credentials, settings)


CurrentUser = Annotated[User, Depends(get_current_user)]


def require_role(*roles: Role) -> Callable[[User], User]:
    """Restrict a route to roles, using the role stored in the database (BR-03)."""

    def guard(user: CurrentUser) -> User:
        if user.role not in roles:
            raise AppError(403, "forbidden", "You do not have access to this.")
        return user

    return guard
