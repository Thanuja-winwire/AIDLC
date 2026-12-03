import os
import tempfile

# Must be set before the app package is imported so the engine uses a throwaway DB.
_db_file = os.path.join(tempfile.mkdtemp(), "test.db")
os.environ["DATABASE_URL"] = f"sqlite:///{_db_file}"
os.environ["SECRET_KEY"] = "test-secret"

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.database import Base, SessionLocal, engine  # noqa: E402
from app.main import app  # noqa: E402
from app.models import Customer, Service, User  # noqa: E402
from app.security import create_access_token  # noqa: E402


@pytest.fixture(autouse=True)
def fresh_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield


@pytest.fixture
def db():
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()


@pytest.fixture
def client():
    return TestClient(app)


def _make_user(db, email, role):
    user = User(name=role.title(), email=email, password_hash="x", role=role)
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@pytest.fixture
def staff_headers(db):
    # Staff token fixture: real login belongs to US-1 / US-14.
    user = _make_user(db, "staff@example.com", "staff")
    return {"Authorization": f"Bearer {create_access_token(user.id, user.role)}"}


@pytest.fixture
def customer_headers(db):
    user = _make_user(db, "cust@example.com", "customer")
    return {"Authorization": f"Bearer {create_access_token(user.id, user.role)}"}


@pytest.fixture
def customer(db):
    c = Customer(name="Ada Lovelace", phone="555-0100")
    db.add(c)
    db.commit()
    db.refresh(c)
    return c


@pytest.fixture
def wash(db):
    s = Service(name="Wash & Fold", unit="kg", price=2.50, is_active=True)
    db.add(s)
    db.commit()
    db.refresh(s)
    return s


@pytest.fixture
def inactive_service(db):
    s = Service(name="Retired", unit="item", price=9, is_active=False)
    db.add(s)
    db.commit()
    db.refresh(s)
    return s
