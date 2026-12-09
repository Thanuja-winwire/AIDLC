from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.errors import conflict, forbidden, not_found
from app.models import Course, Enrollment, Lesson, LessonProgress, User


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


def _is_enrolled(db: Session, user: User, course_id: int) -> bool:
    return (
        db.scalar(
            select(Enrollment.id).where(
                Enrollment.user_id == user.id, Enrollment.course_id == course_id
            )
        )
        is not None
    )


def _completed_lesson_ids(db: Session, user: User, course: Course) -> set[int]:
    lesson_ids = [lesson.id for lesson in course.lessons]
    if not lesson_ids:
        return set()
    rows = db.scalars(
        select(LessonProgress.lesson_id).where(
            LessonProgress.user_id == user.id, LessonProgress.lesson_id.in_(lesson_ids)
        )
    ).all()
    return set(rows)


def _progress(total: int, completed: int) -> dict:
    percent = round(completed * 100 / total) if total else 0
    return {
        "percent_complete": percent,
        "completed_lessons": completed,
        "total_lessons": total,
    }


def list_my_courses(db: Session, user: User) -> list[dict]:
    enrollments = db.scalars(
        select(Enrollment)
        .where(Enrollment.user_id == user.id)
        .order_by(Enrollment.enrolled_at.desc(), Enrollment.id.desc())
    ).all()
    result = []
    for e in enrollments:
        done = _completed_lesson_ids(db, user, e.course)
        result.append(
            {
                "course_id": e.course_id,
                "title": e.course.title,
                **_progress(len(e.course.lessons), len(done)),
                # Assessment and certificate values are placeholders until US-6/7.
                "assessment_status": "none",
                "certificate_id": None,
            }
        )
    return result


def get_learn_course(db: Session, user: User, course_id: int) -> dict:
    course = db.get(Course, course_id)
    if course is None:
        raise not_found("Course not found")
    if not _is_enrolled(db, user, course_id):
        raise forbidden("Enroll in this course to access its lessons")
    done = _completed_lesson_ids(db, user, course)
    return {
        "course_id": course.id,
        "title": course.title,
        "description": course.description,
        **_progress(len(course.lessons), len(done)),
        "lessons": [
            {
                "id": lesson.id,
                "title": lesson.title,
                "content": lesson.content,
                "external_url": lesson.external_url,
                "position": lesson.position,
                "completed": lesson.id in done,
            }
            for lesson in course.lessons
        ],
    }


def complete_lesson(db: Session, user: User, lesson_id: int) -> dict:
    lesson = db.get(Lesson, lesson_id)
    if lesson is None:
        raise not_found("Lesson not found")
    if not _is_enrolled(db, user, lesson.course_id):
        raise forbidden("Enroll in this course to complete its lessons")
    existing = db.scalar(
        select(LessonProgress).where(
            LessonProgress.user_id == user.id, LessonProgress.lesson_id == lesson_id
        )
    )
    if existing is None:  # idempotent: completing twice changes nothing
        db.add(LessonProgress(user_id=user.id, lesson_id=lesson_id))
        db.commit()
    course = lesson.course
    done = _completed_lesson_ids(db, user, course)
    return {
        "lesson_id": lesson_id,
        "course_id": course.id,
        **_progress(len(course.lessons), len(done)),
    }
