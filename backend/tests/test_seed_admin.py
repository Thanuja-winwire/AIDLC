import pytest
from sqlalchemy import func, select

from app.config import settings
from app.main import seed_admin
from app.models import User


@pytest.mark.us("US1-AC1")
def test_us1_ac1_seed_admin_creates_admin_once(session_factory):
    with session_factory() as db:
        first = seed_admin(db)
        assert first.role == "admin" and first.is_active is True
        assert first.email == settings.admin_email.lower()
        second = seed_admin(db)
        assert second.id == first.id
        count = db.scalar(
            select(func.count()).select_from(User).where(User.email == first.email)
        )
        assert count == 1
