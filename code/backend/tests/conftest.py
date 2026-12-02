import os
import sys

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.main import create_app
from app.models import User
from app.security import create_access_token, hash_password
from app.seed import seed_stages

PASSWORD = "Password123"


@pytest.fixture()
def db():
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    Base.metadata.create_all(bind=engine)
    Session = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
    session = Session()
    seed_stages(session)
    try:
        yield session
    finally:
        session.close()
        engine.dispose()


@pytest.fixture()
def client(db):
    app = create_app()

    def _get_db():
        yield db

    app.dependency_overrides[get_db] = _get_db
    # No `with` block: skips the startup seed against the real database.
    return TestClient(app)


@pytest.fixture()
def make_user(db):
    def _make(name="User", email=None, role="sales_executive", is_active=True):
        email = email or f"{name.lower().replace(' ', '')}@example.com"
        user = User(
            name=name,
            email=email.lower(),
            password_hash=hash_password(PASSWORD),
            role=role,
            is_active=is_active,
        )
        db.add(user)
        db.commit()
        return user

    return _make


def auth_header(user) -> dict:
    return {"Authorization": f"Bearer {create_access_token(user.id)}"}


@pytest.fixture()
def admin(make_user):
    return make_user("Admin", "admin@example.com", role="admin")


@pytest.fixture()
def exec1(make_user):
    return make_user("Exec One", "exec1@example.com")


@pytest.fixture()
def exec2(make_user):
    return make_user("Exec Two", "exec2@example.com")


@pytest.fixture()
def admin_h(admin):
    return auth_header(admin)


@pytest.fixture()
def exec1_h(exec1):
    return auth_header(exec1)


@pytest.fixture()
def exec2_h(exec2):
    return auth_header(exec2)
