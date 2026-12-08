import os
import sys
from decimal import Decimal

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app import models  # noqa: F401
from app.core.database import Base
from app.core.deps import get_db
from app.core.security import create_access_token
from app.main import app
from app.models.service import Service
from app.models.user import User


@pytest.fixture()
def db():
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    Base.metadata.create_all(engine)
    session = sessionmaker(bind=engine, autoflush=False)()
    yield session
    session.close()
    engine.dispose()


@pytest.fixture()
def client(db):
    app.dependency_overrides[get_db] = lambda: db
    # No `with`: skips the startup hook that would create the real database file.
    yield TestClient(app)
    app.dependency_overrides.clear()


def make_user(db, email: str, role: str = "customer") -> User:
    user = User(email=email, name=email.split("@")[0], role=role)
    db.add(user)
    db.commit()
    return user


def auth(user: User) -> dict:
    return {"Authorization": f"Bearer {create_access_token(user.id, user.role)}"}


@pytest.fixture()
def customer(db):
    return make_user(db, "cust@example.com")


@pytest.fixture()
def services(db):
    shirt = Service(name="Shirt wash", unit_type="item", price=Decimal("2.50"))
    wash = Service(name="Wash & fold", unit_type="kg", price=Decimal("3.20"))
    old = Service(name="Retired", unit_type="item", price=Decimal("1.00"), is_active=False)
    db.add_all([shirt, wash, old])
    db.commit()
    return {"shirt": shirt, "kg": wash, "inactive": old}
