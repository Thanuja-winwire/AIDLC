import os

os.environ.setdefault("DATABASE_URL", "sqlite://")

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.main import create_app
from app.models import Customer, Service, User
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


@pytest.fixture()
def admin_headers(client):
    token = login(client, ADMIN_EMAIL).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture()
def staff_headers(client):
    token = login(client, STAFF_EMAIL).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture()
def customer_headers(db):
    user = User(name="Cust", email="cust@test.com", phone="3", role="customer",
                password_hash=hash_password(PASSWORD), is_active=True)
    db.add(user)
    db.commit()
    db.refresh(user)
    return {"Authorization": f"Bearer {create_access_token(user)}"}


@pytest.fixture()
def customer(db):
    c = Customer(name="Ada Lovelace", phone="555-0100")
    db.add(c)
    db.commit()
    db.refresh(c)
    return c


@pytest.fixture()
def wash(db):
    s = Service(name="Wash & Fold", unit="kg", price=2.50, is_active=True)
    db.add(s)
    db.commit()
    db.refresh(s)
    return s


@pytest.fixture()
def inactive_service(db):
    s = Service(name="Retired", unit="item", price=9, is_active=False)
    db.add(s)
    db.commit()
    db.refresh(s)
    return s
