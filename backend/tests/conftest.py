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
from app.models import DeliveryTask, Order, User
from app.security import create_token


@pytest.fixture()
def db():
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    Base.metadata.create_all(bind=engine)
    session = sessionmaker(bind=engine)()
    yield session
    session.close()


@pytest.fixture()
def client(db):
    app.dependency_overrides[get_db] = lambda: db
    yield TestClient(app)
    app.dependency_overrides.clear()


def make_user(db, email, role, active=True):
    u = User(email=email, name=email.split("@")[0], role=role, is_active=active)
    db.add(u)
    db.commit()
    return u


def auth(user):
    return {"Authorization": f"Bearer {create_token(user.id)}"}


@pytest.fixture()
def world(db):
    customer = make_user(db, "cust@x.com", "customer")
    order = Order(customer_id=customer.id)
    db.add(order)
    db.commit()
    task = DeliveryTask(order_id=order.id, type="pickup")
    db.add(task)
    db.commit()
    return {
        "task": task,
        "customer": customer,
        "staff": make_user(db, "staff@x.com", "staff"),
        "p1": make_user(db, "p1@x.com", "delivery_partner"),
        "p2": make_user(db, "p2@x.com", "delivery_partner"),
    }
