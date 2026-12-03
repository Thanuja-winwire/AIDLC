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
CUSTOMER_EMAIL = "cust@test.com"
PASSWORD = "Passw0rd!"


def pytest_configure(config):
    config.addinivalue_line("markers", "us(id): acceptance criterion tag")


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
        db.add(
            User(name="Customer", email=CUSTOMER_EMAIL, phone="3", role="customer",
                 password_hash=hash_password(PASSWORD), is_active=True)
        )
        db.commit()
    yield factory
    engine.dispose()


@pytest.fixture()
def db_session(session_factory):
    with session_factory() as db:
        yield db


@pytest.fixture()
def db(session_factory):
    session = session_factory()
    yield session
    session.close()
    session = session_factory()
    try:
        yield session
    finally:
        session.close()
def client(session_factory):
    app = create_app()

    def override_get_db():
        session = session_factory()
        try:
            yield session
        finally:
            session.close()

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
def customer_headers(client):
    token = login(client, CUSTOMER_EMAIL).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}
def _create_user(session, role, email=None, name=None):
    user = models.User(
        name=name or role.title(),
        email=email or f"{role}@example.com",
        phone="000",
        password_hash=hash_password("pw12345678"),
        role=role,
    )
    session.add(user)
    session.commit()
    return user
def make_user(db):
    def _make(role, email=None, name=None):
        return _create_user(db, role, email, name)
    return _make
def auth(make_user):
    def _auth(role):
        user = make_user(role)
        return {"Authorization": f"Bearer {create_access_token(user)}"}
    return _auth
def make_headers(db_session):
    def _make(role, email=None, name=None):
        user = _create_user(db_session, role, email, name)
        return user, {"Authorization": f"Bearer {create_access_token(user)}"}
    return _make
