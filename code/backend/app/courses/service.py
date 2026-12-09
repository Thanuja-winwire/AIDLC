from sqlalchemy import or_, select
from sqlalchemy.orm import Session, selectinload

from app.core.errors import NotFoundError
from app.courses.schemas import AssessmentInfo, CourseDetail, CourseSummary, LessonOut
from app.models import Course


def list_published(db: Session, q: str | None = None) -> list[CourseSummary]:
    stmt = (
        select(Course)
        .options(selectinload(Course.lessons))
        .where(Course.status == "published")
        .order_by(Course.title)
    )
    term = (q or "").strip()
    if term:
        stmt = stmt.where(
            or_(
                Course.title.icontains(term, autoescape=True),
                Course.description.icontains(term, autoescape=True),
            )
        )
    return [
        CourseSummary(
            id=c.id,
            title=c.title,
            description=c.description,
            lesson_count=len(c.lessons),
        )
        for c in db.scalars(stmt)
    ]


def get_published(db: Session, course_id: int) -> CourseDetail:
    course = db.scalar(
        select(Course)
        .options(
            selectinload(Course.lessons),
            selectinload(Course.assessment),
        )
        .where(Course.id == course_id, Course.status == "published")
    )
    if course is None:
        raise NotFoundError("Course not found")
    assessment = None
    if course.assessment is not None:
        a = course.assessment
        assessment = AssessmentInfo(
            title=a.title, pass_mark=a.pass_mark, question_count=len(a.questions)
        )
    return CourseDetail(
        id=course.id,
        title=course.title,
        description=course.description,
        lessons=[LessonOut.model_validate(lesson) for lesson in course.lessons],
        assessment=assessment,
    )
