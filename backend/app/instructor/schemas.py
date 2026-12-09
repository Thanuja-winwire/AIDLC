from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator


def _clean_title(v: str) -> str:
    v = v.strip()
    if not v:
        raise ValueError("must not be blank")
    return v


class CourseIn(BaseModel):
    title: str = Field(max_length=200)
    description: str = Field(default="", max_length=5000)

    _title = field_validator("title")(_clean_title)


class LessonIn(BaseModel):
    title: str = Field(max_length=200)
    content: str = Field(default="", max_length=20000)
    external_url: str | None = Field(default=None, max_length=1000)

    _title = field_validator("title")(_clean_title)

    @field_validator("external_url")
    @classmethod
    def _url(cls, v):
        if v is None or not v.strip():
            return None
        v = v.strip()
        if not v.lower().startswith(("http://", "https://")):
            raise ValueError("must start with http:// or https://")
        return v


class LessonOrder(BaseModel):
    lesson_ids: list[int]


class LessonOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    course_id: int
    title: str
    content: str
    external_url: str | None
    position: int


class CourseSummary(BaseModel):
    id: int
    title: str
    description: str
    is_published: bool
    lesson_count: int
    updated_at: datetime | None = None


class CourseDetail(BaseModel):
    id: int
    title: str
    description: str
    is_published: bool
    lessons: list[LessonOut]
