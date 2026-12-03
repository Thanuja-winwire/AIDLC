import os
import sys
from datetime import date
from decimal import Decimal

import jwt
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from app.config import settings  # noqa: E402
from app.database import Base, get_db  # noqa: E402
from app.main import app  # noqa: E402
from app.models import Expense, User  # noqa: E402


@pytest.fixture()
def db():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(engine)
    session = sessionmaker(bind=engine, expire_on_commit=False)()
    yield session
    session.close()


@pytest.fixture()
def client(db):
    app.dependency_overrides[get_db] = lambda: db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


@pytest.fixture()
def make_user(db):
    def _make(email="alex@example.com"):
        user = User(email=email, password_hash="x")
        db.add(user)
        db.commit()
        return user

    return _make


@pytest.fixture()
def auth(client):
    def _auth(user):
        token = jwt.encode(
            {"sub": str(user.id)}, settings.jwt_secret, algorithm=settings.jwt_algorithm
        )
        client.cookies.set(settings.cookie_name, token)

    return _auth


@pytest.fixture()
def add_expense(db):
    def _add(user, d, category="Food", amount="10.00", description=""):
        e = Expense(
            user_id=user.id,
            amount=Decimal(amount),
            category=category,
            description=description,
            date=date.fromisoformat(d),
        )
        db.add(e)
        db.commit()
        return e

    return _add
