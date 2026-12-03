import os
import sys
import tempfile
from datetime import date
from decimal import Decimal
from pathlib import Path

# Must be set before the app is imported: the engine is built at import time.
_db_dir = tempfile.mkdtemp(prefix="expense-tests-")
os.environ["DATABASE_URL"] = f"sqlite:///{Path(_db_dir) / 'test.db'}"
os.environ["JWT_SECRET"] = "test-secret"
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.config import get_settings  # noqa: E402
from app.database import Base, SessionLocal, engine  # noqa: E402
from app.main import app  # noqa: E402
from app.models import Expense, User  # noqa: E402
from app.security import COOKIE_NAME, create_access_token, hash_password  # noqa: E402


@pytest.fixture(autouse=True)
def _fresh_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield


@pytest.fixture
def db():
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()


@pytest.fixture
def make_user(db):
    def _make(email: str = "user@example.com") -> User:
        user = User(email=email, password_hash="not-a-real-hash")
        db.add(user)
        db.commit()
        db.refresh(user)
        return user

    return _make


@pytest.fixture
def auth_cookie():
    """Return a cookies dict that authenticates as the given user."""

    def _cookie(user: User) -> dict:
        return {get_settings().cookie_name: create_access_token(user.id)}

    return _cookie


@pytest.fixture()
def client():
    with TestClient(app) as c:
        yield c


@pytest.fixture()
def auth(client):
    """Sign the shared test client in as the given user."""

    def _auth(user: User):
        client.cookies.set(COOKIE_NAME, create_access_token(user.id))

    return _auth


@pytest.fixture()
def add_expense(db):
    def _add(user, d, category="Food", amount="10.00", description=""):
        e = Expense(
            user_id=user.id,
            amount=Decimal(amount),
            category=category,
            note=description,
            date=date.fromisoformat(d),
        )
        db.add(e)
        db.commit()
        return e

    return _add


def _make_user_id(email: str = "alex@example.com") -> int:
    session = SessionLocal()
    try:
        user = User(email=email, password_hash=hash_password("password123"))
        session.add(user)
        session.commit()
        return user.id
    finally:
        session.close()


@pytest.fixture()
def auth_client(client):
    """A client signed in as alex@example.com."""
    user_id = _make_user_id()
    client.cookies.set(COOKIE_NAME, create_access_token(user_id))
    return client


@pytest.fixture()
def other_client():
    """A separate client signed in as a different user."""
    user_id = _make_user_id("sam@example.com")
    with TestClient(app) as c:
        c.cookies.set(COOKIE_NAME, create_access_token(user_id))
        yield c
