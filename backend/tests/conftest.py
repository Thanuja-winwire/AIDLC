import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
os.environ["DATABASE_URL"] = "sqlite://"

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import create_engine  # noqa: E402
from sqlalchemy.orm import sessionmaker  # noqa: E402
from sqlalchemy.pool import StaticPool  # noqa: E402

from app import models  # noqa: E402
from app.database import Base, get_db  # noqa: E402
from app.main import app as _app  # noqa: E402
from app.models import User  # noqa: E402
from app.security import create_access_token, hash_password  # noqa: E402

engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
TestingSession = sessionmaker(bind=engine, autoflush=False, autocommit=False)


@pytest.fixture()
def db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    session = TestingSession()
    try:
        yield session
    finally:
        session.close()


@pytest.fixture()
def db_session(db):
    return db


@pytest.fixture()
def app(db):
    def override():
        yield db

    _app.dependency_overrides[get_db] = override
    yield _app
    _app.dependency_overrides.clear()


@pytest.fixture()
def client(app):
    with TestClient(app) as c:
        yield c


def create_user(db, email, role, password="password123", active=True, name=None):
    user = User(name=name or role.title(), email=email, password_hash=hash_password(password), role=role, is_active=active)
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@pytest.fixture()
def make(db):
    return lambda email, role, **kw: create_user(db, email, role, **kw)


@pytest.fixture()
def make_user(db):
    """Accepts make_user("a@x.com", "student") or make_user(role="student", email=..., name=...)."""

    def _make(*args, role=None, email=None, name=None):
        for a in args:
            if "@" in a:
                email = a
            else:
                role = a
        role = role or "student"
        count = db.query(User).count() + 1
        return create_user(
            db, email or f"{role}{count}@example.com", role, name=name or f"{role}{count}"
        )

    return _make


@pytest.fixture()
def auth():
    def _auth(user):
        return {"Authorization": f"Bearer {create_access_token(user.id, user.role)}"}

    return _auth


@pytest.fixture()
def make_course(db):
    def _make(instructor, status="published", lessons=0, title="Course"):
        course = models.Course(title=title, status=status, instructor_id=instructor.id)
        db.add(course)
        db.commit()
        for i in range(lessons):
            db.add(models.Lesson(course_id=course.id, title=f"L{i}", position=i))
        db.commit()
        return course

    return _make


def auth_header(client, email, password="password123"):
    r = client.post("/api/auth/login", json={"email": email, "password": password})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


@pytest.fixture()
def login(client):
    return lambda email, password="password123": auth_header(client, email, password)
