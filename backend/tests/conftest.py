import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

import app.models  # noqa: F401
from app.core.database import Base, get_db
from app.core.security import create_access_token, hash_password
from app.main import app as fastapi_app
from app.models.order import Order
from app.models.user import User


@pytest.fixture()
def db():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    session = sessionmaker(bind=engine, expire_on_commit=False)()
    yield session
    session.close()


@pytest.fixture()
def client(db):
    fastapi_app.dependency_overrides[get_db] = lambda: db
    yield TestClient(fastapi_app)
    fastapi_app.dependency_overrides.clear()


@pytest.fixture()
def make_user(db):
    def _make(role="customer", email=None, active=True):
        user = User(
            name=f"{role} user",
            email=email or f"{role}{db.query(User).count()}@example.com",
            password_hash=hash_password("secret123"),
            role=role,
            is_active=active,
        )
        db.add(user)
        db.commit()
        return user

    return _make


@pytest.fixture()
def auth():
    return lambda user: {"Authorization": f"Bearer {create_access_token(user.id, user.role)}"}


@pytest.fixture()
def make_order(db, make_user):
    def _make(total=500, status="Placed"):
        customer = make_user("customer")
        order = Order(customer_id=customer.id, total=total, status=status)
        db.add(order)
        db.commit()
        return order

    return _make


@pytest.fixture()
def admin_headers(make_user, auth):
    return auth(make_user("admin", email="admin@example.com"))


@pytest.fixture()
def customer_headers(make_user, auth):
    return auth(make_user("customer", email="customer@example.com"))
