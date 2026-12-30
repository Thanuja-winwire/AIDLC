"""A version 1 database gains the job role tables at start-up and keeps its data."""

from collections.abc import Iterator
from pathlib import Path

import pytest
from sqlalchemy import Engine, inspect, select, text
from sqlalchemy.orm import Session

from app.database import init_db, make_engine
from app.models import (
    Assignment,
    Department,
    JobRole,
    JobRoleSkill,
    Level,
    Skill,
    Status,
    TrainingProgram,
    User,
)

# The schema exactly as version 1 created it. Written out, not built from the current
# models, so a later change to an existing table makes this test fail.
V1_SCHEMA = (
    """CREATE TABLE departments (
        id INTEGER NOT NULL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        name_key VARCHAR(300) NOT NULL UNIQUE)""",
    """CREATE TABLE skills (
        id INTEGER NOT NULL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        name_key VARCHAR(300) NOT NULL UNIQUE)""",
    """CREATE TABLE users (
        id INTEGER NOT NULL PRIMARY KEY,
        full_name VARCHAR(100) NOT NULL,
        email VARCHAR(254) NOT NULL UNIQUE,
        password_hash VARCHAR(100) NOT NULL,
        role VARCHAR(20) NOT NULL,
        is_active BOOLEAN NOT NULL,
        department_id INTEGER REFERENCES departments (id),
        manager_id INTEGER REFERENCES users (id),
        CONSTRAINT not_own_manager CHECK (manager_id IS NULL OR manager_id != id))""",
    "CREATE INDEX ix_users_manager_id ON users (manager_id)",
    """CREATE TABLE user_skills (
        user_id INTEGER NOT NULL REFERENCES users (id),
        skill_id INTEGER NOT NULL REFERENCES skills (id),
        level VARCHAR(20) NOT NULL,
        PRIMARY KEY (user_id, skill_id))""",
    """CREATE TABLE training_programs (
        id INTEGER NOT NULL PRIMARY KEY,
        title VARCHAR(150) NOT NULL,
        title_key VARCHAR(450) NOT NULL UNIQUE,
        description VARCHAR(2000) NOT NULL,
        is_active BOOLEAN NOT NULL)""",
    """CREATE TABLE program_skills (
        program_id INTEGER NOT NULL REFERENCES training_programs (id) ON DELETE CASCADE,
        skill_id INTEGER NOT NULL REFERENCES skills (id),
        PRIMARY KEY (program_id, skill_id))""",
    """CREATE TABLE assignments (
        id INTEGER NOT NULL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users (id),
        program_id INTEGER NOT NULL REFERENCES training_programs (id),
        assigned_by_id INTEGER NOT NULL REFERENCES users (id),
        status VARCHAR(20) NOT NULL,
        assigned_at DATETIME NOT NULL,
        updated_at DATETIME NOT NULL,
        UNIQUE (user_id, program_id))""",
)

V1_DATA = (
    "INSERT INTO departments VALUES (1, 'Engineering', 'engineering')",
    "INSERT INTO skills VALUES (1, 'Python', 'python')",
    """INSERT INTO users VALUES
        (1, 'Boss', 'boss@skilltrack.example', 'x', 'manager', 1, 1, NULL),
        (2, 'Dev', 'dev@skilltrack.example', 'x', 'employee', 1, 1, 1)""",
    "INSERT INTO user_skills VALUES (2, 1, 'beginner')",
    """INSERT INTO training_programs VALUES
        (1, 'Python Fundamentals', 'python fundamentals', '', 1)""",
    "INSERT INTO program_skills VALUES (1, 1)",
    """INSERT INTO assignments VALUES
        (1, 2, 1, 1, 'in_progress',
         '2026-01-05 09:00:00.000000', '2026-01-06 09:00:00.000000')""",
)


@pytest.fixture
def v1_engine(tmp_path: Path) -> Iterator[Engine]:
    engine = make_engine(f"sqlite:///{(tmp_path / 'v1.db').as_posix()}")
    with engine.begin() as connection:
        for statement in V1_SCHEMA + V1_DATA:
            connection.execute(text(statement))
    yield engine
    engine.dispose()


def test_upgrade_adds_job_role_tables_and_keeps_data(v1_engine: Engine) -> None:
    before = set(inspect(v1_engine).get_table_names())

    init_db(v1_engine)
    init_db(v1_engine)  # Every later start-up must be harmless too.

    added = set(inspect(v1_engine).get_table_names()) - before
    assert added == {"job_roles", "job_role_skills", "user_job_roles"}

    with Session(v1_engine) as db:
        employee = db.get(User, 2)
        assert employee.full_name == "Dev"
        assert employee.manager_name == "Boss"
        assert employee.department_name == "Engineering"
        assert [(item.skill_name, item.level) for item in employee.skills] == [
            ("Python", Level.BEGINNER)
        ]
        assert employee.job_role_id is None
        program = db.get(TrainingProgram, 1)
        assert [skill.name for skill in program.skills] == ["Python"]
        assert db.get(Assignment, 1).status is Status.IN_PROGRESS
        assert db.scalars(select(Department.name)).all() == ["Engineering"]


def test_upgraded_database_accepts_job_roles(v1_engine: Engine) -> None:
    init_db(v1_engine)

    with Session(v1_engine) as db:
        requirement = JobRoleSkill(skill=db.get(Skill, 1), minimum_level=Level.ADVANCED)
        db.get(User, 2).set_job_role(JobRole(name="Developer", skills=[requirement]))
        db.commit()

    with Session(v1_engine) as db:
        assert db.get(User, 2).job_role_name == "Developer"
