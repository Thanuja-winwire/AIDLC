import os
import sys
import tempfile
from pathlib import Path

# Must be set before the app is imported so the engine uses a temp database.
_db_dir = tempfile.mkdtemp()
os.environ["DATABASE_URL"] = f"sqlite:///{_db_dir}/test.db"
os.environ["JWT_SECRET"] = "test-secret"
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.database import Base, SessionLocal, engine  # noqa: E402
from app.main import app  # noqa: E402
from app.models import User  # noqa: E402
from app.security import COOKIE_NAME, create_access_token, hash_password  # noqa: E402


@pytest.fixture(autouse=True)
def _fresh_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield


@pytest.fixture()
def client():
    with TestClient(app) as c:
        yield c


def make_user(email: str = "alex@example.com") -> int:
    db = SessionLocal()
    try:
        user = User(email=email, password_hash=hash_password("password123"))
        db.add(user)
        db.commit()
        return user.id
    finally:
        db.close()


@pytest.fixture()
def auth_client(client):
    """A client signed in as alex@example.com."""
    user_id = make_user()
    client.cookies.set(COOKIE_NAME, create_access_token(user_id))
    return client


@pytest.fixture()
def other_client():
    """A separate client signed in as a different user."""
    user_id = make_user("sam@example.com")
    with TestClient(app) as c:
        c.cookies.set(COOKIE_NAME, create_access_token(user_id))
        yield c
