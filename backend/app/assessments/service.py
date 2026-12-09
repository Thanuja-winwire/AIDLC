from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.assessments.schemas import (
    AttemptOut,
    AttemptSummary,
    OptionOut,
    QuestionOut,
    QuizOut,
)
from app.core.errors import ForbiddenError, NotFoundError
from app.models import Assessment, Attempt, Course, Enrollment, User


def _require_enrolled(db: Session, user: User, course_id: int) -> int:
    """Return the learner's enrollment id, or raise if the course/enrolment is missing."""
    course = db.scalar(select(Course).where(Course.id == course_id, Course.status == "published"))
    if course is None:
        raise NotFoundError("Course not found")
    enrollment_id = db.scalar(
        select(Enrollment.id).where(Enrollment.user_id == user.id, Enrollment.course_id == course_id)
    )
    if enrollment_id is None:
        raise ForbiddenError("Enrol in this course to take its assessment")
    return enrollment_id


def _get_assessment(db: Session, course_id: int) -> Assessment:
    assessment = db.scalar(
        select(Assessment)
        .options(selectinload(Assessment.questions))
        .where(Assessment.course_id == course_id)
    )
    if assessment is None:
        raise NotFoundError("This course has no assessment")
    return assessment


def get_quiz(db: Session, user: User, course_id: int) -> QuizOut:
    _require_enrolled(db, user, course_id)
    a = _get_assessment(db, course_id)
    questions = sorted(a.questions, key=lambda q: q.id)
    return QuizOut(
        assessment_id=a.id,
        title=a.title,
        pass_mark=a.pass_mark,
        questions=[
            QuestionOut(
                id=q.id,
                text=q.text,
                options=[OptionOut(id=i, text=t) for i, t in enumerate(q.options)],
            )
            for q in questions
        ],
    )


def submit_attempt(db: Session, user: User, course_id: int, answers: dict[int, int]) -> AttemptOut:
    enrollment_id = _require_enrolled(db, user, course_id)
    a = _get_assessment(db, course_id)
    total = len(a.questions)
    correct = sum(1 for q in a.questions if answers.get(q.id) == q.correct_index)
    score = round(correct * 100 / total) if total else 0
    attempt = Attempt(
        enrollment_id=enrollment_id,
        user_id=user.id,
        course_id=course_id,
        assessment_id=a.id,
        score=score,
        passed=score >= a.pass_mark,
    )
    db.add(attempt)
    db.commit()
    db.refresh(attempt)
    return AttemptOut(
        id=attempt.id,
        score=attempt.score,
        passed=attempt.passed,
        pass_mark=a.pass_mark,
        certificate_id=None,
        created_at=attempt.created_at,
    )


def get_summary(db: Session, user: User, course_id: int) -> AttemptSummary:
    _require_enrolled(db, user, course_id)
    where = (Attempt.user_id == user.id, Attempt.course_id == course_id)
    count, best = db.execute(select(func.count(Attempt.id), func.max(Attempt.score)).where(*where)).one()
    latest = db.scalar(select(Attempt).where(*where).order_by(Attempt.id.desc()).limit(1))
    passed = bool(db.scalar(select(Attempt.id).where(*where, Attempt.passed.is_(True)).limit(1)))
    return AttemptSummary(
        best_score=best,
        latest_score=latest.score if latest else None,
        attempt_count=count,
        passed=passed,
    )
