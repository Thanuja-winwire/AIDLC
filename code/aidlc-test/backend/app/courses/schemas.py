from pydantic import BaseModel, ConfigDict


class CourseSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str
    lesson_count: int


class LessonOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    position: int


class AssessmentInfo(BaseModel):
    title: str
    pass_mark: int
    question_count: int


class CourseDetail(BaseModel):
    id: int
    title: str
    description: str
    lessons: list[LessonOut]
    assessment: AssessmentInfo | None = None
