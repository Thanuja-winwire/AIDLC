import os

os.environ.setdefault("DATABASE_URL", "sqlite://")

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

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
