import os
import tempfile

# Must be set before the app is imported so the startup hook never touches a real database file.
_tmp = tempfile.NamedTemporaryFile(suffix=".db", delete=False)
_tmp.close()
os.environ["DATABASE_URL"] = f"sqlite:///{_tmp.name}"

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import create_engine  # noqa: E402
from sqlalchemy.orm import sessionmaker  # noqa: E402
from sqlalchemy.pool import StaticPool  # noqa: E402

import app.models  # noqa: E402, F401
from app.core.config import settings  # noqa: E402
from app.core.database import Base, get_db  # noqa: E402
from app.core.seed import seed_admin  # noqa: E402
from app.main import app  # noqa: E402


@pytest.fixture()
def db_session():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(bind=engine)
    Session = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
    session = Session()
    seed_admin(session, settings)
    yield session
    session.close()
    engine.dispose()


@pytest.fixture()
def client(db_session):
    def _override():
        yield db_session

    app.dependency_overrides[get_db] = _override
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


class Actor:
    def __init__(self, client, headers, user):
        self.client, self.headers, self.user = client, headers, user

    def get(self, url, **kw):
        return self.client.get(url, headers=self.headers, **kw)

    def post(self, url, json=None):
        return self.client.post(url, json=json, headers=self.headers)

    def put(self, url, json=None):
        return self.client.put(url, json=json, headers=self.headers)

    def delete(self, url):
        return self.client.delete(url, headers=self.headers)


def _make(client, email, role):
    r = client.post("/api/auth/register", json={"email": email, "password": "password123", "full_name": email.split("@")[0], "role": role})
    assert r.status_code == 201, r.text
    r = client.post("/api/auth/login", json={"email": email, "password": "password123"})
    assert r.status_code == 200, r.text
    body = r.json()
    return Actor(client, {"Authorization": f"Bearer {body['access_token']}"}, body["user"])


@pytest.fixture()
def make_user(client):
    return lambda email, role: _make(client, email, role)


@pytest.fixture()
def admin(client):
    r = client.post("/api/auth/login", json={"email": settings.admin_email, "password": settings.admin_password})
    assert r.status_code == 200, r.text
    body = r.json()
    return Actor(client, {"Authorization": f"Bearer {body['access_token']}"}, body["user"])


@pytest.fixture()
def alex(make_user):
    return make_user("alex@example.com", "client")


@pytest.fixture()
def jordan(make_user):
    return make_user("jordan@example.com", "freelancer")


@pytest.fixture()
def contract_setup(alex, jordan):
    """A client, a freelancer and an active contract (amount 1000)."""
    p = alex.post("/api/projects", {"title": "Build site", "description": "A site", "budget": 1000, "requirements": ["Home page"]}).json()
    assert alex.post(f"/api/projects/{p['id']}/publish").status_code == 200
    prop = jordan.post(f"/api/projects/{p['id']}/proposals", {"cover_letter": "Hire me", "bid_amount": 1000, "estimated_days": 10}).json()
    r = alex.post(f"/api/proposals/{prop['id']}/accept")
    assert r.status_code == 200, r.text
    return {"project": p, "proposal": prop, "contract": r.json()}
