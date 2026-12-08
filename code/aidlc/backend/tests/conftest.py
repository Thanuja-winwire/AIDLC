import itertools
import os
from decimal import Decimal

os.environ.setdefault("LAUNDRY_DATABASE_URL", "sqlite:///:memory:")

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

import app.models  # noqa: E402,F401
from app.core.database import Base, SessionLocal, engine  # noqa: E402
from app.core.security import create_access_token  # noqa: E402
from app.main import app  # noqa: E402
from app.models import Feedback, Order, Payment, Service  # noqa: E402
from app.models.user import User  # noqa: E402

_counter = itertools.count(1)


@pytest.fixture()
def db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()


@pytest.fixture()
def client(db):
    return TestClient(app)


def make_user(db, email, role="customer"):
    user = User(name=email.split("@")[0], email=email, password_hash="x", role=role)
    db.add(user)
    db.commit()
    return user


def auth(user):
    return {"Authorization": f"Bearer {create_access_token(user.id, user.role)}"}


@pytest.fixture()
def customer(db):
    return make_user(db, "alice@example.com")


@pytest.fixture()
def other_customer(db):
    return make_user(db, "bob@example.com")


@pytest.fixture()
def services(db):
    """Services used by the US-2 order tests: an item, a kg and an inactive one."""
    shirt = Service(name="Shirt wash", unit_type="item", price=Decimal("2.50"))
    wash = Service(name="Wash & fold", unit_type="kg", price=Decimal("3.20"))
    old = Service(name="Retired", unit_type="item", price=Decimal("1.00"), is_active=False)
    db.add_all([shirt, wash, old])
    db.commit()
    return {"shirt": shirt, "kg": wash, "inactive": old}


# --- factory fixtures used by the US-9 tests (registered under their short names;
# the plain helper functions above keep their names for other stories' tests) ---


@pytest.fixture(name="make_user")
def make_user_factory(db):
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


@pytest.fixture(name="auth")
def auth_factory():
    return auth


@pytest.fixture()
def make_order(db, make_user):
    from datetime import date

    def _make(status="Placed", customer=None, total=100):
        customer = customer or make_user("customer")
        order = Order(
            customer_id=customer.id,
            status=status,
            total=total,
            pickup_date=date(2026, 1, 1),
            pickup_window="09:00-11:00",
            delivery_date=date(2026, 1, 3),
            delivery_window="09:00-11:00",
            created_by=customer.id,
        )
        db.add(order)
        db.commit()
        return order

    return _make


@pytest.fixture()
def make_payment(db):
    def _make(order, amount):
        p = Payment(order_id=order.id, amount=amount, method="cash", recorded_by=order.customer_id)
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
