import pytest
from fastapi import Depends, HTTPException
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.main import app
from app.models import Expense, User
from app.security import get_current_user


@pytest.fixture()
def db_session():
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    Base.metadata.create_all(bind=engine)
    session = sessionmaker(bind=engine, autoflush=False)()
    try:
        yield session
    finally:
        session.close()
        engine.dispose()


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


@pytest.fixture()
def client(db_session):
    _register_test_only_route()
    app.dependency_overrides[get_db] = lambda: db_session
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()
