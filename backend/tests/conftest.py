import os
import sys
from pathlib import Path

os.environ["DATABASE_URL"] = "sqlite:///:memory:"
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import pytest  # noqa: E402
from fastapi import Depends  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy.pool import StaticPool  # noqa: E402
from sqlalchemy import create_engine  # noqa: E402
from sqlalchemy.orm import sessionmaker  # noqa: E402

from app.core.database import Base, get_db  # noqa: E402
from app.core.deps import require_role  # noqa: E402
from app.core.security import create_access_token, hash_password  # noqa: E402
from app.main import create_app  # noqa: E402
from app.models import User  # noqa: E402


@pytest.fixture()
def db_session():
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    Base.metadata.create_all(bind=engine)
    Session = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
    session = Session()
    try:
        yield session
    finally:
        session.close()
        engine.dispose()


@pytest.fixture()
def client(db_session):
    app = create_app()

    def _override():
        yield db_session

    app.dependency_overrides[get_db] = _override

    # Probe routes: one protected route per role area (used by RBAC tests).
    @app.get("/probe/learner")
    def learner_area(user=Depends(require_role("learner"))):
        return {"role": user.role}

    @app.get("/probe/instructor")
    def instructor_area(user=Depends(require_role("instructor"))):
        return {"role": user.role}

    @app.get("/probe/admin")
    def admin_area(user=Depends(require_role("admin"))):
        return {"role": user.role}

    with TestClient(app) as c:
        yield c


@pytest.fixture()
def learner(db_session):
    user = User(email="learner@example.com", name="Lena Learner", role="learner")
    db_session.add(user)
    db_session.commit()
    return user


@pytest.fixture()
def auth_headers(learner):
    token = create_access_token(learner.id, learner.role)
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture()
def users(db_session):
    """One active user per role."""
    created = {}
    for role in ("learner", "instructor", "admin"):
        user = User(
            email=f"{role}-user@example.com",
            name=role.title(),
            password_hash=hash_password("Password1!"),
            role=role,
        )
        db_session.add(user)
        db_session.commit()
        db_session.refresh(user)
        created[role] = user
    return created
