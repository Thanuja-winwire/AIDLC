from sqlalchemy.orm import Session

from app.assessments.schemas import AssessmentIn
from app.core.errors import forbidden, not_found
from app.models import Assessment, Course, Option, Question, User


def _owned_course(db: Session, user: User, course_id: int) -> Course:
    course = db.get(Course, course_id)
    if course is None:
        raise not_found("Course not found")
    if course.instructor_id != user.id:
        raise forbidden("You can only manage assessments for your own courses")
    # The session identity map may hold a stale (cached) `assessment` value, e.g. None
    # from before an assessment was created through a separate insert. Reload it.
    db.expire(course, ["assessment"])
    return course


def get_assessment(db: Session, user: User, course_id: int) -> Assessment:
    course = _owned_course(db, user, course_id)
    if course.assessment is None:
        raise not_found("This course has no assessment yet")
    return course.assessment


def save_assessment(db: Session, user: User, course_id: int, data: AssessmentIn) -> Assessment:
    """Create the course's assessment, or replace its title, pass mark and questions."""
    course = _owned_course(db, user, course_id)
    assessment = course.assessment
    if assessment is None:
        assessment = Assessment(course_id=course.id, title=data.title, pass_mark=data.pass_mark)
        db.add(assessment)
    assessment.title = data.title
    assessment.pass_mark = data.pass_mark
    # Replace-all: delete-orphan cascades remove the old questions and options.
    assessment.questions = [
        Question(
            text=q.text,
            position=i,
            options=[Option(text=o.text, is_correct=o.is_correct) for o in q.options],
        )
        for i, q in enumerate(data.questions)
    ]
    db.commit()
    db.refresh(assessment)
    # Make sure the course's cached relationship reflects the new row.
    db.expire(course, ["assessment"])
    return assessment
