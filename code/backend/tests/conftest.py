import os

os.environ["DATABASE_URL"] = "sqlite://"
os.environ["RUN_SCHEDULER"] = "false"
os.environ["BCRYPT_ROUNDS"] = "4"
os.environ["JWT_SECRET"] = "test-secret"

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.core import models  # noqa: E402,F401
from app.core.db import Base, SessionLocal, engine  # noqa: E402
from app.core.models import Role, User, UserStatus  # noqa: E402
from app.core.security import hash_password  # noqa: E402
from app.main import app  # noqa: E402


@pytest.fixture(autouse=True)
def fresh_db():
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    yield


@pytest.fixture
def db():
    with SessionLocal() as session:
        yield session


@pytest.fixture
def client():
    return TestClient(app)


def make_user(db, email, role, status=UserStatus.ACTIVE, **kw):
    user = User(
        email=email,
        password_hash=hash_password("password123"),
        role=role,
        status=status,
        org_name=kw.get("org_name", email.split("@")[0]),
        contact_name=kw.get("contact_name", "Contact"),
        address=kw.get("address", "1 Main St"),
    )
    db.add(user)
    db.commit()
    return user


def login(client, email, password="password123"):
    res = client.post("/auth/login", json={"email": email, "password": password})
    assert res.status_code == 200, res.text
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


@pytest.fixture
def users(db):
    return {
        "admin": make_user(db, "admin@x.org", Role.ADMIN),
        "donor": make_user(db, "donor@x.org", Role.DONOR),
        "ngo": make_user(db, "ngo@x.org", Role.NGO),
        "ngo2": make_user(db, "ngo2@x.org", Role.NGO),
        "vol": make_user(db, "vol@x.org", Role.VOLUNTEER),
        "vol2": make_user(db, "vol2@x.org", Role.VOLUNTEER),
    }


@pytest.fixture
def auth(client, users):
    return {name: login(client, u.email) for name, u in users.items()}
