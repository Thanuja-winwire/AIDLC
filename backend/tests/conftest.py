import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app import models
from app.database import Base, get_db
from app.main import create_app
from app.security import create_access_token, hash_password


@pytest.fixture()
def db_session():
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    Base.metadata.create_all(bind=engine)
    Session = sessionmaker(bind=engine, autoflush=False)
    db = Session()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture()
def client(db_session):
    app = create_app()

    def _get_db():
        yield db_session

    app.dependency_overrides[get_db] = _get_db
    return TestClient(app)


def make_user(db, role, email=None, name=None):
    user = models.User(
        name=name or role.title(),
        email=email or f"{role}@example.com",
        phone="000",
        password_hash=hash_password("pw12345678"),
        role=role,
    )
    db.add(user)
    db.commit()
    return user


@pytest.fixture()
def make_headers(db_session):
    def _make(role, email=None, name=None):
        user = make_user(db_session, role, email, name)
        token = create_access_token(user.id, user.role)
        return user, {"Authorization": f"Bearer {token}"}

    return _make
