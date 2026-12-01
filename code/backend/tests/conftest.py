import os
import sys
import tempfile

_dir = tempfile.mkdtemp()
os.environ["DATABASE_URL"] = f"sqlite:///{_dir}/test.db"
os.environ["SECRET_KEY"] = "test-secret-key-test-secret-key-1234"
os.environ["ADMIN_EMAIL"] = "admin@example.com"
os.environ["ADMIN_PASSWORD"] = "AdminPass1"

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.database import Base, engine  # noqa: E402
from app.main import app, init_db  # noqa: E402
from app.security import login_limiter  # noqa: E402

# allow `from conftest import login` in test modules
sys.modules.setdefault("conftest", sys.modules[__name__])


@pytest.fixture()
def client():
    Base.metadata.drop_all(engine)
    init_db()
    login_limiter.reset()
    return TestClient(app)


def login(client, email, password):
    r = client.post("/api/auth/login", json={"email": email, "password": password})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


@pytest.fixture()
def admin(client):
    return login(client, "admin@example.com", "AdminPass1")


@pytest.fixture()
def attendant(client, admin):
    r = client.post("/api/users", headers=admin, json={
        "email": "att@example.com", "password": "Attend123", "full_name": "Att", "role": "ATTENDANT"})
    assert r.status_code == 201, r.text
    return login(client, "att@example.com", "Attend123")


@pytest.fixture()
def customer(client):
    r = client.post("/api/auth/register", json={"email": "cust@example.com", "password": "Custom123",
                                                "full_name": "Cust"})
    assert r.status_code == 201, r.text
    return login(client, "cust@example.com", "Custom123")


@pytest.fixture()
def lot(client, admin):
    """One area with two CAR slots."""
    a = client.post("/api/areas", headers=admin, json={"name": "A", "capacity": 5, "location": "L",
                                                        "supported_vehicle_types": ["CAR", "MOTORCYCLE"]}).json()
    slots = [client.post(f"/api/areas/{a['id']}/slots", headers=admin,
                         json={"number": n, "vehicle_type": "CAR"}).json() for n in ("1", "2")]
    return a, slots
