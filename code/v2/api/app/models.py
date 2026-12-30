"""Database models. See the functional design's domain entities."""

import enum
from datetime import datetime, timezone

from sqlalchemy import (
    CheckConstraint,
    Column,
    DateTime,
    Dialect,
    Enum,
    ForeignKey,
    String,
    Table,
    TypeDecorator,
    UniqueConstraint,
    exists,
)
from sqlalchemy.orm import Mapped, column_property, mapped_column, relationship, validates

from app.database import Base


class Role(str, enum.Enum):
    EMPLOYEE = "employee"
    MANAGER = "manager"
    ADMIN = "admin"


class Level(str, enum.Enum):
    """Skill levels, declared from lowest to highest."""

    BEGINNER = "beginner"
    INTERMEDIATE = "intermediate"
    ADVANCED = "advanced"
    EXPERT = "expert"

    @property
    def rank(self) -> int:
        """Position in the level order. Compare ranks, never the text values."""
        return list(Level).index(self)


class Status(str, enum.Enum):
    NOT_STARTED = "not_started"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class UTCDateTime(TypeDecorator[datetime]):
    """Store UTC and always return timezone-aware values (SQLite drops the zone)."""

    impl = DateTime
    cache_ok = True

    def process_bind_param(self, value: datetime | None, dialect: Dialect) -> datetime | None:
        if value is None:
            return None
        return value.astimezone(timezone.utc).replace(tzinfo=None)

    def process_result_value(self, value: datetime | None, dialect: Dialect) -> datetime | None:
        if value is None:
            return None
        return value.replace(tzinfo=timezone.utc)


def _enum_column(enum_class: type[enum.Enum]) -> Enum:
    """Store the enum's value (for example "not_started"), not its Python name."""
    return Enum(
        enum_class,
        values_callable=lambda members: [member.value for member in members],
        native_enum=False,
        length=20,
    )


class Department(Base):
    __tablename__ = "departments"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100))
    # Case-folded copy of the name, so uniqueness ignores case for any alphabet.
    name_key: Mapped[str] = mapped_column(String(300), unique=True)

    @validates("name")
    def _set_name_key(self, _key: str, value: str) -> str:
        self.name_key = value.casefold()
        return value


class Skill(Base):
    __tablename__ = "skills"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100))
    name_key: Mapped[str] = mapped_column(String(300), unique=True)

    @validates("name")
    def _set_name_key(self, _key: str, value: str) -> str:
        self.name_key = value.casefold()
        return value


class JobRole(Base):
    """A job position with required skills. It grants no permissions (see Role)."""

    __tablename__ = "job_roles"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100))
    name_key: Mapped[str] = mapped_column(String(300), unique=True)

    skills: Mapped[list["JobRoleSkill"]] = relationship(cascade="all, delete-orphan")

    @validates("name")
    def _set_name_key(self, _key: str, value: str) -> str:
        self.name_key = value.casefold()
        return value


class JobRoleSkill(Base):
    __tablename__ = "job_role_skills"

    job_role_id: Mapped[int] = mapped_column(
        ForeignKey("job_roles.id", ondelete="CASCADE"), primary_key=True
    )
    skill_id: Mapped[int] = mapped_column(ForeignKey("skills.id"), primary_key=True)
    minimum_level: Mapped[Level] = mapped_column(_enum_column(Level))

    skill: Mapped[Skill] = relationship()

    @property
    def skill_name(self) -> str:
        return self.skill.name


class UserJobRole(Base):
    """The one job role of a user. A separate table, so `users` stays as in version 1."""

    __tablename__ = "user_job_roles"

    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), primary_key=True)
    job_role_id: Mapped[int] = mapped_column(ForeignKey("job_roles.id"), index=True)

    job_role: Mapped[JobRole] = relationship()


class User(Base):
    __tablename__ = "users"
    __table_args__ = (
        CheckConstraint("manager_id IS NULL OR manager_id != id", name="not_own_manager"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    full_name: Mapped[str] = mapped_column(String(100))
    email: Mapped[str] = mapped_column(String(254), unique=True)
    password_hash: Mapped[str] = mapped_column(String(100))
    role: Mapped[Role] = mapped_column(_enum_column(Role))
    is_active: Mapped[bool] = mapped_column(default=True)
    department_id: Mapped[int | None] = mapped_column(ForeignKey("departments.id"))
    manager_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), index=True)

    department: Mapped[Department | None] = relationship()
    manager: Mapped["User | None"] = relationship(remote_side=[id], foreign_keys=[manager_id])
    skills: Mapped[list["UserSkill"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )
    job_role_link: Mapped[UserJobRole | None] = relationship(cascade="all, delete-orphan")

    @validates("email")
    def _normalise_email(self, _key: str, value: str) -> str:
        return value.strip().lower()

    def set_job_role(self, job_role: JobRole | None) -> None:
        """Give, change or (with None) remove the job role."""
        if job_role is None:
            self.job_role_link = None
        elif self.job_role_link is None:
            self.job_role_link = UserJobRole(job_role=job_role)
        else:
            # Update the existing row; a second row would break the primary key.
            self.job_role_link.job_role = job_role

    @property
    def department_name(self) -> str | None:
        return self.department.name if self.department else None

    @property
    def manager_name(self) -> str | None:
        return self.manager.full_name if self.manager else None

    @property
    def job_role_id(self) -> int | None:
        return self.job_role_link.job_role.id if self.job_role_link else None

    @property
    def job_role_name(self) -> str | None:
        return self.job_role_link.job_role.name if self.job_role_link else None


class UserSkill(Base):
    __tablename__ = "user_skills"

    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), primary_key=True)
    skill_id: Mapped[int] = mapped_column(ForeignKey("skills.id"), primary_key=True)
    level: Mapped[Level] = mapped_column(_enum_column(Level))

    user: Mapped[User] = relationship(back_populates="skills")
    skill: Mapped[Skill] = relationship()

    @property
    def skill_name(self) -> str:
        return self.skill.name


program_skills = Table(
    "program_skills",
    Base.metadata,
    Column(
        "program_id",
        ForeignKey("training_programs.id", ondelete="CASCADE"),
        primary_key=True,
    ),
    Column("skill_id", ForeignKey("skills.id"), primary_key=True),
)


class TrainingProgram(Base):
    __tablename__ = "training_programs"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(150))
    title_key: Mapped[str] = mapped_column(String(450), unique=True)
    description: Mapped[str] = mapped_column(String(2000), default="")
    is_active: Mapped[bool] = mapped_column(default=True)

    skills: Mapped[list[Skill]] = relationship(secondary=program_skills, order_by=Skill.name)

    @validates("title")
    def _set_title_key(self, _key: str, value: str) -> str:
        self.title_key = value.casefold()
        return value


class Assignment(Base):
    __tablename__ = "assignments"
    __table_args__ = (UniqueConstraint("user_id", "program_id"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    program_id: Mapped[int] = mapped_column(ForeignKey("training_programs.id"))
    assigned_by_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    status: Mapped[Status] = mapped_column(_enum_column(Status), default=Status.NOT_STARTED)
    assigned_at: Mapped[datetime] = mapped_column(UTCDateTime, default=utc_now)
    # Set by the service on a status change, so an unchanged status keeps its time.
    updated_at: Mapped[datetime] = mapped_column(UTCDateTime, default=utc_now)

    user: Mapped[User] = relationship(foreign_keys=[user_id])
    assigned_by: Mapped[User] = relationship(foreign_keys=[assigned_by_id])
    program: Mapped[TrainingProgram] = relationship()

    @property
    def assigned_by_name(self) -> str:
        return self.assigned_by.full_name


# Calculated when read, never stored. Declared here because it needs Assignment.
TrainingProgram.has_assignments = column_property(
    exists()
    .where(Assignment.program_id == TrainingProgram.id)
    .correlate_except(Assignment)
)

# Counts every holder, active or not: any of them blocks deleting the job role.
JobRole.has_users = column_property(
    exists()
    .where(UserJobRole.job_role_id == JobRole.id)
    .correlate_except(UserJobRole)
)
