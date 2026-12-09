import os
import sys
from pathlib import Path

os.environ.setdefault("DATABASE_URL", "sqlite:///:memory:")
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import pytest  # noqa: E402
from fastapi import Depends, FastAPI  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import create_engine  # noqa: E402
from sqlalchemy.orm import sessionmaker  # noqa: E402
from sqlalchemy.pool import StaticPool  # noqa: E402

from app.core.database import Base, get_db  # noqa: E402
from app.core.deps import require_role  # noqa: E402
from app.core.errors import register_error_handlers  # noqa: E402
from app.core.security import hash_password  # noqa: E402
from app import models  # noqa: E402


@pytest.fixture()
def db_session():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(bind=engine)
    session = sessionmaker(bind=engine, autoflush=False, autocommit=False)()
    try:
        yield session
    finally:
        session.close()
        engine.dispose()


@pytest.fixture()
def users(db_session):
    created = {}
    for role in ("learner", "instructor", "admin"):
        user = models.User(
            email=f"{role}@example.com",
            full_name=role.title(),
            password_hash=hash_password("Password1!"),
            role=role,
        )
        db_session.add(user)
        db_session.commit()
        db_session.refresh(user)
        created[role] = user
    return created


@pytest.fixture()
def client(db_session):
    """Probe app with one protected route per role area."""
    app = FastAPI()
    register_error_handlers(app)

    def _db():
        yield db_session

    app.dependency_overrides[get_db] = _db

    @app.get("/probe/learner")
    def learner_area(user=Depends(require_role("learner"))):
        return {"role": user.role}

    @app.get("/probe/instructor")
    def instructor_area(user=Depends(require_role("instructor"))):
        return {"role": user.role}

    @app.get("/probe/admin")
    def admin_area(user=Depends(require_role("admin"))):
        return {"role": user.role}

    return TestClient(app)
