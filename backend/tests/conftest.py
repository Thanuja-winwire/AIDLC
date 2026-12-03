import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.main import app
from app.models import Customer, Order, OrderStatusHistory, User
from app.security import create_access_token, hash_password


@pytest.fixture()
def db():
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    Base.metadata.create_all(bind=engine)
    session = sessionmaker(bind=engine, autoflush=False)()
    yield session
    session.close()


@pytest.fixture()
def client(db):
    def override():
        yield db

    app.dependency_overrides[get_db] = override
    yield TestClient(app)
    app.dependency_overrides.clear()


def _make_user(db, role, email):
    u = User(
        name=role.title(), email=email, phone="1",
        password_hash=hash_password("password1"), role=role,
    )
    db.add(u)
    db.commit()
    return u


@pytest.fixture()
def staff(db):
    return _make_user(db, "staff", "staff@example.com")


@pytest.fixture()
def staff_headers(staff):
    return {"Authorization": f"Bearer {create_access_token(staff.id)}"}


@pytest.fixture()
def customer_headers(db):
    u = _make_user(db, "customer", "cu@example.com")
    return {"Authorization": f"Bearer {create_access_token(u.id)}"}


@pytest.fixture()
def make_order(db, staff):
    def _make(status="placed"):
        c = Customer(name="Cust", email="c@example.com", phone="9", address="Addr")
        db.add(c)
        db.commit()
        o = Order(customer_id=c.id, status=status, total=100, created_by=staff.id)
        db.add(o)
        db.commit()
        db.add(OrderStatusHistory(order_id=o.id, status=status, changed_by=staff.id))
        db.commit()
        return o

    return _make
