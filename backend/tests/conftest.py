import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
os.environ.setdefault("DATABASE_URL", "sqlite://")

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app import models
from app.database import Base, get_db
from app.main import create_app
from app.models import User
from app.security import create_access_token, hash_password

ADMIN_EMAIL = "admin@test.com"
STAFF_EMAIL = "staff@test.com"
PASSWORD = "Passw0rd!"


@pytest.fixture()
def session_factory():
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    Base.metadata.create_all(bind=engine)
    factory = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    with factory() as db:
        db.add(
            User(name="Admin", email=ADMIN_EMAIL, phone="1", role="admin",
                 password_hash=hash_password(PASSWORD), is_active=True)
        )
        db.add(
            User(name="Staff", email=STAFF_EMAIL, phone="2", role="staff",
                 password_hash=hash_password(PASSWORD), is_active=True)
        )
        db.commit()
    yield factory
    engine.dispose()


@pytest.fixture()
def db(session_factory):
    session = session_factory()
    yield session
    session.close()


@pytest.fixture()
def db_session(session_factory):
    db = session_factory()
    try:
        yield db
    finally:
        db.close()
def client(session_factory):
    app = create_app()

    def override_get_db():
        db = session_factory()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    return TestClient(app)


def login(client, email, password=PASSWORD):
    return client.post("/api/auth/login", json={"email": email, "password": password})


@pytest.fixture()
def admin_headers(client):
    token = login(client, ADMIN_EMAIL).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture()
def staff_headers(client):
    token = login(client, STAFF_EMAIL).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture()
def make_user(db):
    def _make(role, email=None):
        user = User(
            name=f"{role} user",
            email=email or f"{role}@example.com",
            phone="000",
            password_hash="x",
            role=role,
        )
        db.add(user)
        db.commit()
        return user

    return _make


@pytest.fixture()
def auth(make_user):
    def _auth(role):
        user = make_user(role)
        return {"Authorization": f"Bearer {create_access_token(user)}"}

    return _auth
def make_user(db, role, email=None, name=None):
    user = models.User(
        name=name or role.title(),
        email=email or f"{role}@example.com",
        phone="000",
        password_hash=hash_password("pw12345678"),
        role=role,
    )
    db.add(user)
    db.commit()
    return user
def make_headers(db_session):
    def _make(role, email=None, name=None):
        user = make_user(db_session, role, email, name)
        token = create_access_token(user)
        return user, {"Authorization": f"Bearer {token}"}
