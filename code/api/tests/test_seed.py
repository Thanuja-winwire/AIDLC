from fastapi.testclient import TestClient
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.config import Settings
from app.models import Assignment, Department, Skill, TrainingProgram, User
from app.seed import ADMIN_EMAIL, EMPLOYEE_EMAIL, MANAGER_EMAIL, seed


def _count(db: Session, model: type) -> int:
    return db.scalar(select(func.count()).select_from(model)) or 0


def test_seed_creates_demo_data(db: Session, settings: Settings) -> None:
    seed(db, settings)
    assert _count(db, User) == 3
    assert _count(db, Department) == 3
    assert _count(db, Skill) == 5
    assert _count(db, TrainingProgram) == 4
    assert _count(db, Assignment) == 1


def test_seed_is_repeatable(db: Session, settings: Settings) -> None:
    seed(db, settings)
    seed(db, settings)
    assert _count(db, User) == 3
    assert _count(db, TrainingProgram) == 4
    assert _count(db, Assignment) == 1


def test_seeded_accounts_can_sign_in(
    client: TestClient, db: Session, settings: Settings
) -> None:
    seed(db, settings)
    for email in (ADMIN_EMAIL, MANAGER_EMAIL, EMPLOYEE_EMAIL):
        response = client.post(
            "/api/auth/login", json={"email": email, "password": settings.demo_password}
        )
        assert response.status_code == 200, response.text
