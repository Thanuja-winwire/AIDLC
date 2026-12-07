from datetime import datetime

from pydantic import BaseModel, ConfigDict


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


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
