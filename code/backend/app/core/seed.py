from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import Settings
from app.core.security import hash_password
from app.models.entities import User


def seed_admin(db: Session, settings: Settings) -> None:
    """Create the initial Admin account if no user with the configured email exists."""
    email = settings.admin_email.strip().lower()
    if db.scalar(select(User).where(User.email == email)):
        return
    db.add(
        User(
            email=email,
            password_hash=hash_password(settings.admin_password),
            full_name=settings.admin_name,
            role="admin",
            is_active=True,
        )
    )
    db.commit()
