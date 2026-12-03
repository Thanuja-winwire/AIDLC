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
from app.security import hash_password

ADMIN_EMAIL = "admin@test.com"
STAFF_EMAIL = "staff@test.com"
CUSTOMER_EMAIL = "customer@test.com"
PASSWORD = "Passw0rd!"


@pytest.fixture()
def session_factory():
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    Base.metadata.create_all(bind=engine)
    factory = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    with factory() as db:
        for name, email, phone, role in (
            ("Admin", ADMIN_EMAIL, "1", "admin"),
            ("Staff", STAFF_EMAIL, "2", "staff"),
            ("Customer", CUSTOMER_EMAIL, "3", "customer"),
        ):
            db.add(
                User(name=name, email=email, phone=phone, role=role,
                     password_hash=hash_password(PASSWORD), is_active=True)
            )
        db.commit()
    yield factory
    engine.dispose()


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


@pytest.fixture()
def db(session_factory):
    session = session_factory()
    try:
        yield session
    finally:
        session.close()


def login(client, email, password=PASSWORD):
    return client.post("/api/auth/login", json={"email": email, "password": password})


def _headers(client, email):
    token = login(client, email).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture()
def admin_headers(client):
    return _headers(client, ADMIN_EMAIL)


@pytest.fixture()
def staff_headers(client):
    return _headers(client, STAFF_EMAIL)


@pytest.fixture()
def customer_headers(client):
    return _headers(client, CUSTOMER_EMAIL)
