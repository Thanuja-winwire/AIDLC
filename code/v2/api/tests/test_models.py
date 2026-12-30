"""Foundation tests: model constraints, password hashing, tokens and settings."""

from dataclasses import replace
from datetime import timezone

import pytest
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.config import Settings, load_settings
from app.errors import AppError, conflict_from_integrity_error
from app.models import (
    Assignment,
    Department,
    JobRole,
    JobRoleSkill,
    Level,
    Role,
    Skill,
    Status,
    TrainingProgram,
    User,
    UserJobRole,
    UserSkill,
)
from app.security import (
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password,
)


def make_user(email: str, role: Role = Role.EMPLOYEE, **fields) -> User:
    return User(full_name=email, email=email, password_hash="x", role=role, **fields)


def assert_conflict(db: Session, code: str) -> None:
    with pytest.raises(IntegrityError) as caught:
        db.commit()
    assert conflict_from_integrity_error(caught.value).code == code
    db.rollback()


def count(db: Session, model) -> int:
    return db.scalar(select(func.count()).select_from(model))


def test_relationships_and_derived_values(db: Session) -> None:
    engineering = Department(name="Engineering")
    manager = make_user("boss@skilltrack.example", Role.MANAGER)
    employee = make_user("dev@skilltrack.example", manager=manager, department=engineering)
    python = Skill(name="Python")
    program = TrainingProgram(title="Python Fundamentals", skills=[python])
    employee.skills.append(UserSkill(skill=python, level=Level.BEGINNER))
    db.add_all([employee, program])
    db.commit()

    assert employee.manager_name == manager.full_name
    assert employee.department_name == "Engineering"
    assert employee.skills[0].skill_name == "Python"
    assert program.has_assignments is False

    assignment = Assignment(user=employee, assigned_by=manager, program=program)
    db.add(assignment)
    db.commit()

    assert assignment.status is Status.NOT_STARTED
    assert assignment.assigned_by_name == manager.full_name
    assert assignment.assigned_at.tzinfo == timezone.utc
    assert program.has_assignments is True


def test_email_is_stored_lowercase_and_unique(db: Session) -> None:
    db.add(make_user("Person@SkillTrack.example"))
    db.commit()
    db.add(make_user("person@skilltrack.example"))

    assert_conflict(db, "duplicate_email")


@pytest.mark.parametrize("model", [Department, Skill, JobRole])
def test_names_are_unique_ignoring_case(db: Session, model) -> None:
    db.add(model(name="Équipe"))
    db.commit()
    db.add(model(name="ÉQUIPE"))

    assert_conflict(db, "duplicate_name")


def test_program_is_assigned_only_once(db: Session) -> None:
    manager = make_user("boss@skilltrack.example", Role.MANAGER)
    employee = make_user("dev@skilltrack.example", manager=manager)
    program = TrainingProgram(title="React Essentials")
    db.add(Assignment(user=employee, assigned_by=manager, program=program))
    db.commit()
    db.add(Assignment(user=employee, assigned_by=manager, program=program))

    assert_conflict(db, "already_assigned")


def test_department_in_use_cannot_be_deleted(db: Session) -> None:
    department = Department(name="Engineering")
    db.add(make_user("dev@skilltrack.example", department=department))
    db.commit()
    db.delete(department)

    assert_conflict(db, "in_use")


def test_levels_are_ranked_in_order_not_as_text() -> None:
    ordered = [Level.BEGINNER, Level.INTERMEDIATE, Level.ADVANCED, Level.EXPERT]

    assert sorted(Level, key=lambda level: level.rank) == ordered


def test_job_role_is_given_changed_and_removed(db: Session) -> None:
    developer = JobRole(name="Software Developer")
    lead = JobRole(name="Engineering Manager")
    employee = make_user("dev@skilltrack.example")
    db.add_all([developer, lead, employee])
    db.commit()

    assert (employee.job_role_id, employee.job_role_name) == (None, None)
    assert developer.has_users is False

    employee.set_job_role(developer)
    db.commit()
    assert (employee.job_role_id, employee.job_role_name) == (developer.id, developer.name)
    assert developer.has_users is True

    employee.set_job_role(lead)
    db.commit()
    assert employee.job_role_name == "Engineering Manager"
    assert developer.has_users is False
    assert count(db, UserJobRole) == 1

    employee.set_job_role(None)
    db.commit()
    assert employee.job_role_id is None
    assert count(db, UserJobRole) == 0


def test_user_cannot_hold_two_job_roles(db: Session) -> None:
    developer = JobRole(name="Software Developer")
    lead = JobRole(name="Engineering Manager")
    employee = make_user("dev@skilltrack.example")
    employee.set_job_role(developer)
    db.add_all([employee, lead])
    db.commit()
    user_id, lead_id = employee.id, lead.id
    db.expunge_all()
    db.add(UserJobRole(user_id=user_id, job_role_id=lead_id))

    with pytest.raises(IntegrityError):
        db.commit()


def test_job_role_held_by_an_inactive_user_cannot_be_deleted(db: Session) -> None:
    developer = JobRole(name="Software Developer")
    employee = make_user("dev@skilltrack.example", is_active=False)
    employee.set_job_role(developer)
    db.add(employee)
    db.commit()
    db.delete(developer)

    assert_conflict(db, "in_use")


def test_required_skill_cannot_be_deleted(db: Session) -> None:
    python = Skill(name="Python")
    db.add(
        JobRole(
            name="Software Developer",
            skills=[JobRoleSkill(skill=python, minimum_level=Level.ADVANCED)],
        )
    )
    db.commit()
    db.delete(python)

    assert_conflict(db, "in_use")


def test_deleting_a_job_role_removes_its_requirements_only(db: Session) -> None:
    python = Skill(name="Python")
    developer = JobRole(
        name="Software Developer",
        skills=[JobRoleSkill(skill=python, minimum_level=Level.ADVANCED)],
    )
    db.add(developer)
    db.commit()
    assert developer.skills[0].skill_name == "Python"

    db.delete(developer)
    db.commit()

    assert count(db, JobRoleSkill) == 0
    assert count(db, Skill) == 1


def test_password_hashing() -> None:
    hashed = hash_password("correct horse")

    assert hashed != "correct horse"
    assert verify_password("correct horse", hashed)
    assert not verify_password("wrong horse", hashed)
    assert not verify_password("x" * 73, hashed)
    with pytest.raises(ValueError):
        hash_password("é" * 37)  # 74 bytes


def test_token_round_trip(settings: Settings) -> None:
    token = create_access_token(42, settings)

    assert decode_access_token(token, settings) == 42


@pytest.mark.parametrize("problem", ["expired", "wrong_secret", "garbage"])
def test_bad_tokens_are_rejected(settings: Settings, problem: str) -> None:
    if problem == "expired":
        token = create_access_token(1, replace(settings, token_expire_minutes=-1))
    elif problem == "wrong_secret":
        other = replace(settings, jwt_secret="another-secret-that-is-also-long-enough")
        token = create_access_token(1, other)
    else:
        token = "not-a-token"

    with pytest.raises(AppError) as caught:
        decode_access_token(token, settings)
    assert caught.value.status_code == 401
    assert caught.value.code == "not_authenticated"


def test_settings_require_a_secret(monkeypatch: pytest.MonkeyPatch) -> None:
    # Set to empty rather than removed, so a local .env file cannot supply it.
    monkeypatch.setenv("JWT_SECRET", "")

    with pytest.raises(RuntimeError, match="JWT_SECRET"):
        load_settings()
