from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models import Assignment, Course, Submission, User, utcnow


def grade(correct_indexes: list[int], answers: list[int]) -> tuple[int, int]:
    """Returns (score, total): the number of correct answers and the number of questions.

    Missing or out-of-range answers count as wrong.
    """
    total = len(correct_indexes)
    score = sum(1 for i, correct in enumerate(correct_indexes) if i < len(answers) and answers[i] == correct)
    return score, total


def percent(score: int, total: int) -> int:
    return round(100 * score / total) if total else 0


# ---- Assignment grading (US-9) ----


def _owns(user: User, course: Course) -> bool:
    return user.role == "admin" or (user.role == "instructor" and course.instructor_id == user.id)


def get_assignment_for_owner(db: Session, user: User, assignment_id: int) -> Assignment:
    assignment = db.get(Assignment, assignment_id)
    if assignment is None:
        raise HTTPException(status_code=404, detail="Assignment not found")
    course = db.get(Course, assignment.course_id)
    if course is None or not _owns(user, course):
        raise HTTPException(status_code=403, detail="You do not have permission to do this")
    return assignment


def list_submissions(db: Session, user: User, assignment_id: int) -> list[dict]:
    """All submissions of an assignment, for its owning instructor (or an admin)."""
    get_assignment_for_owner(db, user, assignment_id)
    rows = (
        db.query(Submission, User)
        .join(User, User.id == Submission.student_id)
        .filter(Submission.assignment_id == assignment_id)
        .order_by(Submission.submitted_at, Submission.id)
        .all()
    )
    return [to_dict(sub, student.name) for sub, student in rows]


def to_dict(sub: Submission, student_name: str | None = None) -> dict:
    return {
        "id": sub.id,
        "assignment_id": sub.assignment_id,
        "student_id": sub.student_id,
        "student_name": student_name,
        "text": sub.text,
        "filename": sub.filename,
        "submitted_at": sub.submitted_at,
        "score": sub.score,
        "feedback": sub.feedback,
        "graded_at": sub.graded_at,
    }


def grade_submission(db: Session, user: User, submission_id: int, score: int, feedback: str) -> Submission:
    sub = db.get(Submission, submission_id)
    if sub is None:
        raise HTTPException(status_code=404, detail="Submission not found")
    get_assignment_for_owner(db, user, sub.assignment_id)
    sub.score = score
    sub.feedback = feedback
    sub.graded_at = utcnow()
    db.commit()
    db.refresh(sub)
    return sub


def get_submission_for_user(db: Session, user: User, submission_id: int) -> Submission:
    """A student sees only their own submission; the owning instructor/admin sees any."""
    sub = db.get(Submission, submission_id)
    if sub is None:
        raise HTTPException(status_code=404, detail="Submission not found")
    if sub.student_id == user.id:
        return sub
    get_assignment_for_owner(db, user, sub.assignment_id)
    return sub
