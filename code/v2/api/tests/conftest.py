"""Shared fixtures: test settings, a fresh in-memory database and an API client."""

from collections.abc import Callable, Iterator
from dataclasses import dataclass

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import Engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.config import Settings, get_settings
from app.database import get_db, init_db, make_engine
from app.main import create_app
from app.models import (
    Department,
    JobRole,
    JobRoleSkill,
    Level,
    Role,
    Skill,
    TrainingProgram,
    User,
)
from app.security import create_access_token, hash_password

PASSWORD = "Password123!"


@pytest.fixture
def settings() -> Settings:
    return Settings(
        jwt_secret="test-secret-that-is-long-enough-for-hs256",
        database_url="sqlite://",
        cors_origins=("http://localhost:5173",),
        token_expire_minutes=60,
        demo_password="DemoPassword1!",
    )


@pytest.fixture
def engine(settings: Settings) -> Iterator[Engine]:
    # StaticPool keeps one connection, so every session sees the same memory database.
    test_engine = make_engine(settings.database_url, poolclass=StaticPool)
    init_db(test_engine)
    yield test_engine
    test_engine.dispose()


@pytest.fixture
def db(engine: Engine) -> Iterator[Session]:
    with Session(engine, autoflush=False) as session:
        yield session


@pytest.fixture
def client(settings: Settings, engine: Engine) -> Iterator[TestClient]:
    app = create_app(settings)

    def override_db() -> Iterator[Session]:
        with Session(engine, autoflush=False) as session:
            yield session

    app.dependency_overrides[get_db] = override_db
    app.dependency_overrides[get_settings] = lambda: settings
    # Not used as a context manager, so startup never touches the real database.
    yield TestClient(app)


@dataclass(frozen=True)
class World:
    """Ids of the records most API tests start from."""

    admin: int
    manager: int
    employee: int
    other_manager: int
    outsider: int
    department: int
    skill: int
    program: int


@pytest.fixture(scope="session")
def password_hash() -> str:
    return hash_password(PASSWORD)


@pytest.fixture
def world(engine: Engine, password_hash: str) -> World:
    """An admin, two managers, one report of each manager, and a small catalog."""
    with Session(engine) as session:
        department = Department(name="Engineering")
        skill = Skill(name="Python")
        program = TrainingProgram(title="Python Fundamentals", skills=[skill])

        def user(name: str, role: Role, manager: User | None = None) -> User:
            return User(
                full_name=name.title(),
                email=f"{name.replace(' ', '.')}@skilltrack.example",
                password_hash=password_hash,
                role=role,
                manager=manager,
            )

        admin = user("admin", Role.ADMIN)
        manager = user("manager", Role.MANAGER)
        other_manager = user("other manager", Role.MANAGER)
        employee = user("employee", Role.EMPLOYEE, manager)
        outsider = user("outsider", Role.EMPLOYEE, other_manager)
        session.add_all(
            [department, program, admin, manager, other_manager, employee, outsider]
        )
        session.commit()
        return World(
            admin=admin.id,
            manager=manager.id,
            employee=employee.id,
            other_manager=other_manager.id,
            outsider=outsider.id,
            department=department.id,
            skill=skill.id,
            program=program.id,
        )


@pytest.fixture
def job_role(engine: Engine, world: World) -> int:
    """A "Developer" job role that requires Python at Intermediate."""
    with Session(engine) as session:
        role = JobRole(name="Developer")
        role.skills = [JobRoleSkill(skill_id=world.skill, minimum_level=Level.INTERMEDIATE)]
        session.add(role)
        session.commit()
        return role.id


@pytest.fixture
def auth(settings: Settings) -> Callable[[int], dict[str, str]]:
    """Authorization header for a user id."""

    def headers(user_id: int) -> dict[str, str]:
        return {"Authorization": f"Bearer {create_access_token(user_id, settings)}"}

    return headers
