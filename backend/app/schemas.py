from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator, model_validator

Role = Literal["admin", "instructor", "student"]
CourseStatus = Literal["draft", "published"]


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str
    role: str


class RegisterIn(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)

    @field_validator("name")
    @classmethod
    def strip_name(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("name required")
        return v


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class UserCreateIn(RegisterIn):
    role: Role


# ---- Courses ----


class CourseCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str = Field(default="", max_length=5000)
    status: CourseStatus = "draft"

    @field_validator("title")
    @classmethod
    def _strip_title(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("title must not be blank")
        return v


class CourseUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=200)
    description: Optional[str] = Field(default=None, max_length=5000)
    status: Optional[CourseStatus] = None

    @field_validator("title")
    @classmethod
    def _strip_title(cls, v):
        if v is None:
            return v
        v = v.strip()
        if not v:
            raise ValueError("title must not be blank")
        return v


class CourseOut(ORMModel):
    id: int
    title: str
    description: str
    status: str
    instructor_id: int
    created_at: datetime
    updated_at: datetime


# ---- Enrollment ----


class CourseSummary(ORMModel):
    id: int
    title: str
    description: str | None = ""
    category: str | None = ""
    status: str
    instructor_id: int
    instructor_name: str
    created_at: datetime | None = None


class EnrollmentOut(BaseModel):
    course_id: int
    enrolled_at: datetime


class ProgressOut(BaseModel):
    completed_items: int
    total_items: int
    percent: int


class MyEnrollmentOut(BaseModel):
    course: CourseSummary
    progress: ProgressOut
    certificate_code: str | None = None


class RosterEntry(BaseModel):
    student_id: int
    name: str
    email: str
    enrolled_at: datetime
    percent: int


# ---- Quizzes (US-7) ----


class QuestionIn(BaseModel):
    text: str = Field(min_length=1)
    options: list[str] = Field(min_length=2, max_length=6)
    correct_index: int

    @model_validator(mode="after")
    def check_correct(self):
        if not 0 <= self.correct_index < len(self.options):
            raise ValueError("correct_index out of range")
        return self


class QuizIn(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    questions: list[QuestionIn] = Field(min_length=1)


class QuestionStudentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    text: str
    options: list[str]


class QuestionStaffOut(QuestionStudentOut):
    correct_index: int


class QuizStudentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    course_id: int
    title: str
    questions: list[QuestionStudentOut]


class QuizStaffOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    course_id: int
    title: str
    questions: list[QuestionStaffOut]


class QuizSummaryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    course_id: int
    title: str


class AttemptIn(BaseModel):
    answers: list[int]


class AttemptOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    quiz_id: int
    score: int
    total: int
    percent: int
    created_at: datetime | None = None
