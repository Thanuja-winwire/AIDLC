"""Shared fixtures: in-memory database, test client, and staff/admin/customer users."""
import os

os.environ["DATABASE_URL"] = "sqlite://"

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.main import app
from app.models import User
from app.security import create_access_token, hash_password


@pytest.fixture()
def db_session():
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    Base.metadata.create_all(bind=engine)
    session = sessionmaker(bind=engine, autoflush=False, autocommit=False)()
    try:
        yield session
    finally:
        session.close()
        engine.dispose()


@pytest.fixture()
def client(db_session):
    def _override():
        yield db_session

    app.dependency_overrides[get_db] = _override
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


def _make_user(db, role: str, email: str) -> dict:
    user = User(
        name=role.title(), email=email, password_hash=hash_password("pw-12345"), role=role
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return {"Authorization": f"Bearer {create_access_token(user.id)}"}


@pytest.fixture()
def staff_headers(db_session):
    return _make_user(db_session, "staff", "staff@example.com")


@pytest.fixture()
def admin_headers(db_session):
    return _make_user(db_session, "admin", "admin@example.com")


@pytest.fixture()
def customer_headers(db_session):
    return _make_user(db_session, "customer", "cust@example.com")
