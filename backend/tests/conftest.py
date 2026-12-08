import itertools
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app import models  # noqa: F401
from app.core.database import Base, get_db
from app.core.security import create_access_token
from app.main import app
from app.models import Feedback, Order, Payment, User

_counter = itertools.count(1)


@pytest.fixture()
def db():
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    Base.metadata.create_all(bind=engine)
    session = sessionmaker(bind=engine, autoflush=False)()
    yield session
    session.close()
    engine.dispose()


@pytest.fixture()
def client(db):
    def override():
        yield db

    app.dependency_overrides[get_db] = override
    yield TestClient(app)
    app.dependency_overrides.clear()


@pytest.fixture()
def make_user(db):
    def _make(role="customer", **kw):
        n = next(_counter)
        user = User(
            name=kw.get("name", f"{role} {n}"),
            email=f"{role}{n}@example.com",
            password_hash="x",
            role=role,
            is_active=kw.get("is_active", True),
        )
        db.add(user)
        db.commit()
        return user

    return _make


@pytest.fixture()
def auth():
    def _auth(user):
        return {"Authorization": f"Bearer {create_access_token(user.id, user.role)}"}

    return _auth


@pytest.fixture()
def make_order(db, make_user):
    def _make(status="Placed", customer=None, total=100):
        customer = customer or make_user("customer")
        order = Order(customer_id=customer.id, status=status, total=total)
        db.add(order)
        db.commit()
        return order

    return _make


@pytest.fixture()
def make_payment(db):
    def _make(order, amount):
        p = Payment(order_id=order.id, amount=amount, method="cash")
        db.add(p)
        db.commit()
        return p

    return _make


@pytest.fixture()
def make_feedback(db):
    def _make(order, rating, comment=None):
        f = Feedback(
            order_id=order.id, customer_id=order.customer_id, rating=rating, comment=comment
        )
        db.add(f)
        db.commit()
        return f

    return _make
