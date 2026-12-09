from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.errors import ForbiddenError, NotFoundError
from app.instructor.schemas import RosterEntry
from app.models import Attempt, Certificate, Course, Enrollment, Lesson, LessonProgress, User


def get_roster(db: Session, course_id: int, instructor: User) -> list[RosterEntry]:
    """Progress of every learner enrolled in a course the instructor owns."""
    course = db.get(Course, course_id)
    if course is None:
        raise NotFoundError("Course not found")
    if course.instructor_id != instructor.id:
        raise ForbiddenError("You do not have access to this course")

    total_lessons = db.scalar(select(func.count(Lesson.id)).where(Lesson.course_id == course_id)) or 0

    rows = db.execute(
        select(Enrollment, User)
        .join(User, User.id == Enrollment.user_id)
        .where(Enrollment.course_id == course_id)
        .order_by(User.name, Enrollment.id)
    ).all()
    if not rows:
        return []

    enrollment_ids = [enrollment.id for enrollment, _ in rows]
    completed = dict(
        db.execute(
            select(LessonProgress.enrollment_id, func.count(LessonProgress.id))
            .join(Lesson, Lesson.id == LessonProgress.lesson_id)
            .where(LessonProgress.enrollment_id.in_(enrollment_ids), Lesson.course_id == course_id)
            .group_by(LessonProgress.enrollment_id)
        ).all()
    )
    best_scores = dict(
        db.execute(
            select(Attempt.enrollment_id, func.max(Attempt.score))
            .where(Attempt.enrollment_id.in_(enrollment_ids))
            .group_by(Attempt.enrollment_id)
        ).all()
    )
    certified = set(
        db.scalars(select(Certificate.enrollment_id).where(Certificate.enrollment_id.in_(enrollment_ids)))
    )

    roster = []
    for enrollment, user in rows:
        done = completed.get(enrollment.id, 0)
        percent = round(done * 100 / total_lessons) if total_lessons else 0
        roster.append(
            RosterEntry(
                user_id=user.id,
                full_name=user.name,
                email=user.email,
                percent_complete=min(percent, 100),
                best_score=best_scores.get(enrollment.id),
                certificate_issued=enrollment.id in certified,
                enrolled_at=enrollment.enrolled_at,
            )
        )
    return roster
