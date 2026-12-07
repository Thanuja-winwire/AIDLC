import os

os.environ["DATABASE_URL"] = "sqlite://"
os.environ.setdefault("SECRET_KEY", "test-secret")

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy.pool import StaticPool  # noqa: E402
from sqlalchemy.orm import sessionmaker  # noqa: E402
from sqlalchemy import create_engine  # noqa: E402

from app import models  # noqa: E402
from app.database import Base, get_db  # noqa: E402
from app.main import create_app  # noqa: E402
from app.security import create_access_token, hash_password  # noqa: E402


@pytest.fixture()
def db_session():
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    Base.metadata.create_all(bind=engine)
    session = sessionmaker(bind=engine, autoflush=False, autocommit=False)()
    yield session
    session.close()
    engine.dispose()


@pytest.fixture()
def app(db_session):
    application = create_app()

    def override():
        yield db_session

    application.dependency_overrides[get_db] = override
    return application


@pytest.fixture()
def client(app):
    return TestClient(app)


@pytest.fixture()
def make_user(db_session):
    def _make(role="student", email=None, name=None):
        count = db_session.query(models.User).count() + 1
        user = models.User(
            name=name or f"{role}{count}",
            email=email or f"{role}{count}@example.com",
            password_hash=hash_password("pw123456"),
            role=role,
        )
        db_session.add(user)
        db_session.commit()
        return user

    return _make


@pytest.fixture()
def auth():
    def _auth(user):
        return {"Authorization": f"Bearer {create_access_token(user.id, user.role)}"}

    return _auth


@pytest.fixture()
def make_course(db_session):
    def _make(instructor, status="published", lessons=0, title="Course"):
        course = models.Course(title=title, status=status, instructor_id=instructor.id)
        db_session.add(course)
        db_session.commit()
        for i in range(lessons):
            db_session.add(models.Lesson(course_id=course.id, title=f"L{i}", position=i))
        db_session.commit()
        return course

    return _make
