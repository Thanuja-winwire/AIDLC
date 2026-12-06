import os
import tempfile

_db_dir = tempfile.mkdtemp()
os.environ["DATABASE_URL"] = f"sqlite:///{_db_dir}/test.db"
os.environ["FRONTEND_ORIGIN"] = "http://localhost:5173"
os.environ["SMTP_HOST"] = ""

import pytest  # noqa: E402
from fastapi import Depends, HTTPException  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy.orm import Session  # noqa: E402

from app.database import Base, SessionLocal, engine, get_db  # noqa: E402
from app.main import app  # noqa: E402
from app.models import Expense, User  # noqa: E402
from app.security import get_current_user, hash_password  # noqa: E402
from app.services import email_service  # noqa: E402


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
def db_session(db):
    return db


def _register_test_only_route():
    """Test-only owner-scoped route, using get_current_user exactly as US-3's real
    /api/expenses endpoints will. Proves US1-AC6 without building US-3."""
    path = "/test-only/expenses/{expense_id}"
    if any(getattr(r, "path", None) == path for r in app.routes):
        return

    @app.get(path)
    def read_expense(
        expense_id: int,
        user: User = Depends(get_current_user),
        db: Session = Depends(get_db),
    ):
        exp = db.get(Expense, expense_id)
        if exp is None or exp.user_id != user.id:
            raise HTTPException(404, "Not found")
        return {"id": exp.id, "category": exp.category}

    @app.delete(path)
    def delete_expense(
        expense_id: int,
        user: User = Depends(get_current_user),
        db: Session = Depends(get_db),
    ):
        exp = db.get(Expense, expense_id)
        if exp is None or exp.user_id != user.id:
            raise HTTPException(404, "Not found")
        db.delete(exp)
        db.commit()
        return {"deleted": True}


@pytest.fixture
def client():
    _register_test_only_route()
    return TestClient(app)


@pytest.fixture
def user(db):
    u = User(email="alex@example.com", password_hash=hash_password("OldPassword1"))
    db.add(u)
    db.commit()
    return u


@pytest.fixture
def sent_emails(monkeypatch):
    sent = []
    monkeypatch.setattr(email_service, "send_reset_email", lambda to, token: sent.append((to, token)))
    return sent
