import os
import tempfile

_db_file = os.path.join(tempfile.gettempdir(), "parking_test.db")
os.environ["DATABASE_URL"] = f"sqlite:///{_db_file}"
os.environ["ADMIN_USERNAME"] = "admin"
os.environ["ADMIN_PASSWORD"] = "admin12345"

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.database import Base, SessionLocal, engine  # noqa: E402
from app.main import app, seed  # noqa: E402


@pytest.fixture(autouse=True)
def fresh_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        seed(db)
    yield


@pytest.fixture()
def client():
    return TestClient(app)


@pytest.fixture()
def db():
    with SessionLocal() as session:
        yield session


def _login(client, username, password):
    r = client.post("/api/auth/login", json={"username": username, "password": password})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


@pytest.fixture()
def admin(client):
    return _login(client, "admin", "admin12345")


@pytest.fixture()
def attendant(client, admin):
    r = client.post("/api/users", headers=admin, json={
        "username": "sam", "password": "password1", "full_name": "Sam", "role": "attendant"})
    assert r.status_code == 201, r.text
    return _login(client, "sam", "password1")


@pytest.fixture()
def customer(client):
    r = client.post("/api/auth/register", json={
        "username": "casey", "password": "password1", "full_name": "Casey"})
    assert r.status_code == 201, r.text
    return _login(client, "casey", "password1")


@pytest.fixture()
def customer_id(client, customer):
    return client.get("/api/auth/me", headers=customer).json()["id"]


@pytest.fixture()
def setup_lot(client, admin):
    """One area with a car slot, a motorcycle slot and a second car slot."""
    area = client.post("/api/areas", headers=admin,
                       json={"name": "Lot A", "location": "North", "capacity": 10}).json()
    slots = {}
    for number, vtype in (("A1", "car"), ("A2", "car"), ("M1", "motorcycle")):
        slots[number] = client.post("/api/slots", headers=admin, json={
            "area_id": area["id"], "number": number, "vehicle_type": vtype}).json()
    return {"area": area, "slots": slots}


@pytest.fixture()
def car(client, customer):
    return client.post("/api/vehicles", headers=customer,
                       json={"plate_number": "abc 123", "vehicle_type": "car"}).json()
