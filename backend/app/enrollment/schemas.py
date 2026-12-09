from datetime import datetime

from pydantic import BaseModel


class EnrollRequest(BaseModel):
    course_id: int


class EnrollmentOut(BaseModel):
    id: int
    course_id: int
    enrolled_at: datetime


class MyCourseOut(BaseModel):
    course_id: int
    title: str
    percent_complete: int
    completed_lessons: int
    total_lessons: int
    assessment_status: str
    certificate_id: int | None


class LessonOut(BaseModel):
    id: int
    title: str
    content: str
    external_url: str | None
    position: int
    completed: bool


class LearnCourseOut(BaseModel):
    course_id: int
    title: str
    description: str
    percent_complete: int
    completed_lessons: int
    total_lessons: int
    lessons: list[LessonOut]


class CompleteOut(BaseModel):
    lesson_id: int
    course_id: int
    percent_complete: int
    completed_lessons: int
    total_lessons: int
