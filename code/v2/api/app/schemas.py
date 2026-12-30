"""Request and response shapes. These are the contract with the web app."""

import enum
import re
from datetime import datetime
from typing import Annotated, Any, ClassVar, Self

from pydantic import (
    AfterValidator,
    BaseModel,
    ConfigDict,
    Field,
    StringConstraints,
    field_validator,
    model_validator,
)

from app.models import Level, Role, Status
from app.security import MAX_PASSWORD_BYTES

# Largest id SQLite can hold; anything bigger is rejected instead of crashing.
MAX_ID = 2**63 - 1
MIN_PASSWORD_LENGTH = 8
# The domain stops at its first usable dot, so there is only one way to match.
_EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s][^@\s.]*\.[^@\s]+$")


def _check_email(value: str) -> str:
    if not _EMAIL_PATTERN.match(value):
        raise ValueError("Enter a valid email address.")
    return value.lower()


def _check_password(value: str) -> str:
    if len(value) < MIN_PASSWORD_LENGTH:
        raise ValueError(f"Password must be at least {MIN_PASSWORD_LENGTH} characters.")
    if len(value.encode("utf-8")) > MAX_PASSWORD_BYTES:
        raise ValueError(f"Password must be at most {MAX_PASSWORD_BYTES} bytes.")
    return value


Email = Annotated[
    str,
    StringConstraints(strip_whitespace=True, max_length=254),
    AfterValidator(_check_email),
]
Password = Annotated[str, AfterValidator(_check_password)]
Name = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)]
Title = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=150)]
Description = Annotated[str, StringConstraints(strip_whitespace=True, max_length=2000)]
RecordId = Annotated[int, Field(ge=1, le=MAX_ID)]


class OrmModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class PatchModel(BaseModel):
    """A partial update: only the fields sent are changed."""

    # Fields for which an explicit null means "clear the value".
    clearable: ClassVar[frozenset[str]] = frozenset()

    @model_validator(mode="after")
    def _reject_nulls(self) -> Self:
        for field in self.model_fields_set:
            if getattr(self, field) is None and field not in self.clearable:
                raise ValueError(f"{field} cannot be null.")
        return self

    def changes(self) -> dict[str, Any]:
        return self.model_dump(exclude_unset=True)


# Sign-in


class LoginRequest(BaseModel):
    # Deliberately unconstrained: every failed sign-in looks the same (BR-01).
    email: str
    password: str


class UserOut(OrmModel):
    id: int
    full_name: str
    email: str
    role: Role
    is_active: bool
    department_id: int | None
    department_name: str | None
    manager_id: int | None
    manager_name: str | None
    job_role_id: int | None
    job_role_name: str | None


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# Employees


class EmployeeCreate(BaseModel):
    full_name: Name
    email: Email
    password: Password
    role: Role
    department_id: RecordId | None = None
    manager_id: RecordId | None = None
    job_role_id: RecordId | None = None


class EmployeeUpdate(PatchModel):
    clearable: ClassVar[frozenset[str]] = frozenset(
        {"department_id", "manager_id", "job_role_id"}
    )

    full_name: Name | None = None
    email: Email | None = None
    role: Role | None = None
    department_id: RecordId | None = None
    manager_id: RecordId | None = None
    job_role_id: RecordId | None = None
    is_active: bool | None = None


# Departments and skills


class NameIn(BaseModel):
    name: Name


class DepartmentOut(OrmModel):
    id: int
    name: str


class SkillOut(OrmModel):
    id: int
    name: str


# Skill profiles


class UserSkillCreate(BaseModel):
    skill_id: RecordId
    level: Level


class LevelIn(BaseModel):
    level: Level


class UserSkillOut(OrmModel):
    skill_id: int
    skill_name: str
    level: Level


# Training programs


class ProgramCreate(BaseModel):
    title: Title
    description: Description = ""
    skill_ids: list[RecordId] = Field(default_factory=list)


class ProgramUpdate(PatchModel):
    title: Title | None = None
    description: Description | None = None
    skill_ids: list[RecordId] | None = None
    is_active: bool | None = None


class ProgramOut(OrmModel):
    id: int
    title: str
    description: str
    is_active: bool
    skills: list[SkillOut]
    has_assignments: bool


# Assignments and team


class AssignmentCreate(BaseModel):
    program_id: RecordId


class StatusIn(BaseModel):
    status: Status


class AssignmentOut(OrmModel):
    id: int
    program: ProgramOut
    status: Status
    assigned_by_name: str
    assigned_at: datetime
    updated_at: datetime


class ProgressSummary(BaseModel):
    total: int
    not_started: int
    in_progress: int
    completed: int


class MemberOverview(OrmModel):
    employee: UserOut
    skills: list[UserSkillOut]
    assignments: list[AssignmentOut]
    summary: ProgressSummary


# Job roles


class RequiredSkillIn(BaseModel):
    skill_id: RecordId
    minimum_level: Level


class RequiredSkillOut(OrmModel):
    skill_id: int
    skill_name: str
    minimum_level: Level


def _check_unique_skills(skills: list[RequiredSkillIn] | None) -> list[RequiredSkillIn] | None:
    if skills is not None:
        ids = [item.skill_id for item in skills]
        if len(ids) != len(set(ids)):
            raise ValueError("A skill can be listed only once.")
    return skills


class JobRoleCreate(BaseModel):
    name: Name
    skills: list[RequiredSkillIn] = Field(default_factory=list)

    _unique_skills = field_validator("skills")(_check_unique_skills)


class JobRoleUpdate(PatchModel):
    name: Name | None = None
    skills: list[RequiredSkillIn] | None = None

    _unique_skills = field_validator("skills")(_check_unique_skills)


class JobRoleOut(OrmModel):
    id: int
    name: str
    skills: list[RequiredSkillOut]
    has_users: bool

    @field_validator("skills")
    @classmethod
    def _sort_skills(cls, skills: list[RequiredSkillOut]) -> list[RequiredSkillOut]:
        return sorted(skills, key=lambda item: (item.skill_name.casefold(), item.skill_id))


# Skill gaps


class GapState(str, enum.Enum):
    COMPARED = "compared"
    NO_JOB_ROLE = "no_job_role"
    NO_REQUIRED_SKILLS = "no_required_skills"


class SuggestedProgram(BaseModel):
    id: int
    title: str
    assignment_status: Status | None


class SkillGapOut(BaseModel):
    skill_id: int
    skill_name: str
    required_level: Level
    current_level: Level | None
    met: bool
    programs: list[SuggestedProgram]


class GapReport(BaseModel):
    employee: UserOut
    state: GapState
    skills: list[SkillGapOut]


class PersonGapRow(BaseModel):
    user_id: int
    full_name: str
    job_role_name: str | None
    state: GapState
    required_count: int
    gap_count: int


class CommonGap(BaseModel):
    skill_id: int
    skill_name: str
    people_short: int


class GapSummary(BaseModel):
    people_compared: int
    meeting_all: int
    common_gaps: list[CommonGap]


class GapOverview(BaseModel):
    summary: GapSummary
    people: list[PersonGapRow]
