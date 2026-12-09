from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.errors import AppError, forbidden, not_found
from app.instructor.schemas import CourseIn, LessonIn
from app.models import Course, Lesson, User


def _summary(c: Course) -> dict:
    return {
        "id": c.id,
        "title": c.title,
        "description": c.description,
        "is_published": c.is_published,
        "lesson_count": len(c.lessons),
        "updated_at": c.updated_at,
    }


def _detail(c: Course) -> dict:
    return {
        "id": c.id,
        "title": c.title,
        "description": c.description,
        "is_published": c.is_published,
        "lessons": list(c.lessons),
    }


def _own_course(db: Session, user: User, course_id: int) -> Course:
    course = db.get(Course, course_id)
    if course is None:
        raise not_found("Course not found")
    if course.instructor_id != user.id:
        raise forbidden("You can only manage your own courses")
    return course


def _own_lesson(db: Session, user: User, lesson_id: int) -> Lesson:
    lesson = db.get(Lesson, lesson_id)
    if lesson is None:
        raise not_found("Lesson not found")
    _own_course(db, user, lesson.course_id)
    return lesson


def _renumber(db: Session, course: Course) -> None:
    lessons = db.scalars(
        select(Lesson).where(Lesson.course_id == course.id).order_by(Lesson.position, Lesson.id)
    ).all()
    for i, lesson in enumerate(lessons):
        lesson.position = i


def list_courses(db: Session, user: User) -> list[dict]:
    courses = db.scalars(
        select(Course).where(Course.instructor_id == user.id).order_by(Course.id.desc())
    ).all()
    return [_summary(c) for c in courses]


def create_course(db: Session, user: User, data: CourseIn) -> dict:
    course = Course(title=data.title, description=data.description, instructor_id=user.id)
    db.add(course)
    db.commit()
    db.refresh(course)
    return _detail(course)


def get_course(db: Session, user: User, course_id: int) -> dict:
    return _detail(_own_course(db, user, course_id))


def update_course(db: Session, user: User, course_id: int, data: CourseIn) -> dict:
    course = _own_course(db, user, course_id)
    course.title = data.title
    course.description = data.description
    db.commit()
    db.refresh(course)
    return _detail(course)


def publish_course(db: Session, user: User, course_id: int) -> dict:
    course = _own_course(db, user, course_id)
    if not course.lessons:
        raise AppError(422, "Add at least one lesson before publishing")
    course.is_published = True
    db.commit()
    db.refresh(course)
    return _detail(course)


def delete_course(db: Session, user: User, course_id: int) -> None:
    course = _own_course(db, user, course_id)
    db.delete(course)
    db.commit()


def add_lesson(db: Session, user: User, course_id: int, data: LessonIn) -> Lesson:
    course = _own_course(db, user, course_id)
    lesson = Lesson(
        course_id=course.id,
        title=data.title,
        content=data.content,
        external_url=data.external_url,
        position=len(course.lessons),
    )
    db.add(lesson)
    db.commit()
    db.refresh(lesson)
    return lesson


def update_lesson(db: Session, user: User, lesson_id: int, data: LessonIn) -> Lesson:
    lesson = _own_lesson(db, user, lesson_id)
    lesson.title = data.title
    lesson.content = data.content
    lesson.external_url = data.external_url
    db.commit()
    db.refresh(lesson)
    return lesson


def delete_lesson(db: Session, user: User, lesson_id: int) -> None:
    lesson = _own_lesson(db, user, lesson_id)
    course = db.get(Course, lesson.course_id)
    db.delete(lesson)
    db.flush()
    _renumber(db, course)
    db.commit()


def reorder_lessons(db: Session, user: User, course_id: int, lesson_ids: list[int]) -> dict:
    course = _own_course(db, user, course_id)
    current = {lesson.id: lesson for lesson in course.lessons}
    if len(lesson_ids) != len(current) or set(lesson_ids) != set(current):
        raise AppError(422, "lesson_ids must list every lesson of the course exactly once")
    for i, lid in enumerate(lesson_ids):
        current[lid].position = i
    db.commit()
    db.refresh(course)
    return _detail(course)
