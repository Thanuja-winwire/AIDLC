"""Repeatable demo data. Run from code/v2/api with: python -m app.seed

Safe to run many times: anything that already exists (matched by email, name or
title) is left as it is. The one exception: an existing demo account without a
job role is given its sample one.

The demo employee's sample skill and assignment are added only when the seed
creates that account, so removing them later is not undone.
"""

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import Settings, get_settings
from app.database import get_engine, init_db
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
    UserSkill,
)
from app.security import hash_password

DEPARTMENTS = ["Engineering", "People Operations", "Sales"]
SKILLS = ["Python", "Communication", "Project Management", "Data Analysis", "Leadership"]
PROGRAMS = [
    ("Python Fundamentals", "Core Python for everyday work.", ["Python"]),
    ("Effective Communication", "Clear writing and presenting.", ["Communication"]),
    ("Leading Teams", "Coaching and leadership basics.", ["Leadership", "Project Management"]),
    ("Data Analysis Basics", "Spreadsheets and simple analysis.", ["Data Analysis"]),
]
JOB_ROLES = {
    "Software Developer": [
        ("Python", Level.INTERMEDIATE),
        ("Communication", Level.INTERMEDIATE),
        ("Data Analysis", Level.BEGINNER),
    ],
    "Engineering Manager": [
        ("Leadership", Level.ADVANCED),
        ("Communication", Level.ADVANCED),
        ("Project Management", Level.INTERMEDIATE),
    ],
}

ADMIN_EMAIL = "admin@skilltrack.example"
MANAGER_EMAIL = "manager@skilltrack.example"
EMPLOYEE_EMAIL = "employee@skilltrack.example"


def _by_key(db: Session, model: type, column: str, value: str):  # type: ignore[no-untyped-def]
    return db.scalar(select(model).where(getattr(model, column) == value.casefold()))


def seed(db: Session, settings: Settings) -> None:
    departments: dict[str, Department] = {}
    for name in DEPARTMENTS:
        department = _by_key(db, Department, "name_key", name) or Department(name=name)
        db.add(department)
        departments[name] = department

    skills: dict[str, Skill] = {}
    for name in SKILLS:
        skill = _by_key(db, Skill, "name_key", name) or Skill(name=name)
        db.add(skill)
        skills[name] = skill

    programs: dict[str, TrainingProgram] = {}
    for title, description, skill_names in PROGRAMS:
        program = _by_key(db, TrainingProgram, "title_key", title) or TrainingProgram(
            title=title,
            description=description,
            skills=[skills[n] for n in skill_names],
        )
        db.add(program)
        programs[title] = program
    db.flush()

    job_roles: dict[str, JobRole] = {}
    for name, required in JOB_ROLES.items():
        job_role = _by_key(db, JobRole, "name_key", name)
        if job_role is None:
            job_role = JobRole(name=name)
            job_role.skills = [
                JobRoleSkill(skill_id=skills[skill_name].id, minimum_level=level)
                for skill_name, level in required
            ]
            db.add(job_role)
        job_roles[name] = job_role
    db.flush()

    password_hash = hash_password(settings.demo_password)

    def get_or_create_user(
        email: str, name: str, role: Role, department: Department, manager: User | None = None
    ) -> tuple[User, bool]:
        """Return the account and whether this run created it."""
        user = db.scalar(select(User).where(User.email == email))
        if user is not None:
            return user, False
        user = User(
            full_name=name,
            email=email,
            password_hash=password_hash,
            role=role,
            department_id=department.id,
            manager_id=manager.id if manager else None,
        )
        db.add(user)
        db.flush()
        return user, True

    get_or_create_user(
        ADMIN_EMAIL, "Alex Admin", Role.ADMIN, departments["People Operations"]
    )
    manager, _ = get_or_create_user(
        MANAGER_EMAIL, "Morgan Manager", Role.MANAGER, departments["Engineering"]
    )
    employee, employee_created = get_or_create_user(
        EMPLOYEE_EMAIL, "Erin Employee", Role.EMPLOYEE, departments["Engineering"], manager
    )

    for user, job_role_name in ((manager, "Engineering Manager"), (employee, "Software Developer")):
        if user.job_role_link is None:
            user.set_job_role(job_roles[job_role_name])

    if employee_created:
        db.add(UserSkill(user_id=employee.id, skill_id=skills["Python"].id, level=Level.INTERMEDIATE))
        db.add(
            Assignment(
                user_id=employee.id,
                program_id=programs["Python Fundamentals"].id,
                assigned_by_id=manager.id,
                status=Status.IN_PROGRESS,
            )
        )
    db.commit()


def main() -> None:
    settings = get_settings()
    init_db()
    with Session(get_engine()) as db:
        seed(db, settings)
    print("Demo data is ready. Accounts (password from DEMO_PASSWORD, or the default):")
    for email in (ADMIN_EMAIL, MANAGER_EMAIL, EMPLOYEE_EMAIL):
        print(f"  {email}")


if __name__ == "__main__":
    main()
