from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.errors import conflict, not_found
from app.models import Course, Enrollment, User


def enroll(db: Session, user: User, course_id: int) -> Enrollment:
    course = db.get(Course, course_id)
    if course is None or not course.is_published:
        raise not_found("Course not found")
    existing = db.scalar(
        select(Enrollment).where(
            Enrollment.user_id == user.id, Enrollment.course_id == course_id
        )
    )
    if existing is not None:
        raise conflict("You are already enrolled in this course")
    enrollment = Enrollment(user_id=user.id, course_id=course_id)
    db.add(enrollment)
    db.commit()
    db.refresh(enrollment)
    return enrollment


def unenroll(db: Session, user: User, course_id: int) -> None:
    enrollment = db.scalar(
        select(Enrollment).where(
            Enrollment.user_id == user.id, Enrollment.course_id == course_id
        )
    )
    if enrollment is None:
        raise not_found("You are not enrolled in this course")
    db.delete(enrollment)
    db.commit()


def list_my_courses(db: Session, user: User) -> list[dict]:
    enrollments = db.scalars(
        select(Enrollment)
        .where(Enrollment.user_id == user.id)
        .order_by(Enrollment.enrolled_at.desc(), Enrollment.id.desc())
    ).all()
    # Progress, assessment and certificate values are placeholders until US-5/6/7.
    return [
        {
            "course_id": e.course_id,
            "title": e.course.title,
            "percent_complete": 0,
            "completed_lessons": 0,
            "total_lessons": len(e.course.lessons),
            "assessment_status": "none",
            "certificate_id": None,
        }
        for e in enrollments
    ]
