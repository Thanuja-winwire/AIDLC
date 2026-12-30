from collections.abc import Callable

from fastapi.testclient import TestClient
from sqlalchemy import delete, func, select
from sqlalchemy.orm import Session

from app.config import Settings
from app.models import (
    Assignment,
    Department,
    JobRole,
    Skill,
    TrainingProgram,
    User,
    UserJobRole,
    UserSkill,
)
from app.seed import ADMIN_EMAIL, EMPLOYEE_EMAIL, MANAGER_EMAIL, seed


def _count(db: Session, model: type) -> int:
    return db.scalar(select(func.count()).select_from(model)) or 0


def _user(db: Session, email: str) -> User:
    return db.scalars(select(User).where(User.email == email)).one()


def _job_role(db: Session, name: str) -> JobRole:
    return db.scalars(select(JobRole).where(JobRole.name == name)).one()


def test_seed_creates_demo_data(db: Session, settings: Settings) -> None:
    seed(db, settings)
    assert _count(db, User) == 3
    assert _count(db, Department) == 3
    assert _count(db, Skill) == 5
    assert _count(db, TrainingProgram) == 4
    assert _count(db, Assignment) == 1
    assert _count(db, JobRole) == 2
    assert _user(db, EMPLOYEE_EMAIL).job_role_name == "Software Developer"
    assert _user(db, MANAGER_EMAIL).job_role_name == "Engineering Manager"
    assert _user(db, ADMIN_EMAIL).job_role_name is None


def test_seed_is_repeatable(db: Session, settings: Settings) -> None:
    seed(db, settings)
    seed(db, settings)
    assert _count(db, User) == 3
    assert _count(db, TrainingProgram) == 4
    assert _count(db, Assignment) == 1
    assert _count(db, JobRole) == 2
    assert _count(db, UserJobRole) == 2


def test_demo_employee_has_one_met_skill_and_two_gaps(
    client: TestClient,
    db: Session,
    settings: Settings,
    auth: Callable[[int], dict[str, str]],
) -> None:
    seed(db, settings)
    response = client.get("/api/skill-gaps/me", headers=auth(_user(db, EMPLOYEE_EMAIL).id))
    assert response.status_code == 200, response.text
    body = response.json()
    assert body["state"] == "compared"
    assert [(item["skill_name"], item["met"]) for item in body["skills"]] == [
        ("Communication", False),
        ("Data Analysis", False),
        ("Python", True),
    ]


def test_seed_gives_an_existing_account_a_missing_job_role(
    db: Session, settings: Settings
) -> None:
    seed(db, settings)
    _user(db, EMPLOYEE_EMAIL).set_job_role(None)
    db.commit()
    seed(db, settings)
    assert _user(db, EMPLOYEE_EMAIL).job_role_name == "Software Developer"


def test_seed_keeps_a_job_role_already_held(db: Session, settings: Settings) -> None:
    seed(db, settings)
    _user(db, EMPLOYEE_EMAIL).set_job_role(_job_role(db, "Engineering Manager"))
    db.commit()
    seed(db, settings)
    assert _user(db, EMPLOYEE_EMAIL).job_role_name == "Engineering Manager"


def test_seed_leaves_an_existing_job_role_unchanged(db: Session, settings: Settings) -> None:
    seed(db, settings)
    _job_role(db, "Software Developer").skills = []
    db.commit()
    seed(db, settings)
    assert _job_role(db, "Software Developer").skills == []


def test_seed_does_not_restore_a_removed_skill_or_assignment(
    db: Session, settings: Settings
) -> None:
    seed(db, settings)
    db.execute(delete(UserSkill))
    db.execute(delete(Assignment))
    db.commit()
    seed(db, settings)
    assert _count(db, UserSkill) == 0
    assert _count(db, Assignment) == 0


def test_seeded_accounts_can_sign_in(
    client: TestClient, db: Session, settings: Settings
) -> None:
    seed(db, settings)
    for email in (ADMIN_EMAIL, MANAGER_EMAIL, EMPLOYEE_EMAIL):
        response = client.post(
            "/api/auth/login", json={"email": email, "password": settings.demo_password}
        )
        assert response.status_code == 200, response.text
