from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_user, require_roles
from app.models import Course, Enrollment, Question, Quiz, QuizAttempt, User
from app.schemas import (
    AttemptIn,
    AttemptOut,
    QuizIn,
    QuizStaffOut,
    QuizStudentOut,
    QuizSummaryOut,
)
from app.services.grading_service import grade, percent

router = APIRouter(prefix="/api", tags=["quizzes"])


def _get_course(db: Session, course_id: int) -> Course:
    course = db.get(Course, course_id)
    if course is None:
        raise HTTPException(status_code=404, detail="Course not found")
    return course


def _get_quiz(db: Session, quiz_id: int) -> Quiz:
    quiz = db.get(Quiz, quiz_id)
    if quiz is None:
        raise HTTPException(status_code=404, detail="Quiz not found")
    return quiz


def _can_manage(user: User, course: Course) -> bool:
    return user.role == "admin" or (user.role == "instructor" and course.instructor_id == user.id)


def _require_manage(user: User, course: Course) -> None:
    if not _can_manage(user, course):
        raise HTTPException(status_code=403, detail="You do not have permission to do this")


def _require_access(db: Session, user: User, course: Course) -> None:
    if _can_manage(user, course):
        return
    enrolled = (
        db.query(Enrollment)
        .filter(Enrollment.student_id == user.id, Enrollment.course_id == course.id)
        .first()
    )
    if user.role != "student" or enrolled is None:
        raise HTTPException(status_code=403, detail="You are not enrolled in this course")


def _build_questions(body: QuizIn) -> list[Question]:
    return [
        Question(position=i, text=q.text, options=q.options, correct_index=q.correct_index)
        for i, q in enumerate(body.questions)
    ]


@router.post("/courses/{course_id}/quizzes", response_model=QuizStaffOut, status_code=201)
def create_quiz(
    course_id: int,
    body: QuizIn,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles("admin", "instructor")),
):
    course = _get_course(db, course_id)
    _require_manage(user, course)
    quiz = Quiz(course_id=course_id, title=body.title, questions=_build_questions(body))
    db.add(quiz)
    db.commit()
    db.refresh(quiz)
    return quiz


@router.get("/courses/{course_id}/quizzes", response_model=list[QuizSummaryOut])
def list_quizzes(
    course_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    course = _get_course(db, course_id)
    _require_access(db, user, course)
    return db.query(Quiz).filter(Quiz.course_id == course_id).order_by(Quiz.id).all()


@router.get("/quizzes/{quiz_id}")
def get_quiz(
    quiz_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    quiz = _get_quiz(db, quiz_id)
    course = _get_course(db, quiz.course_id)
    _require_access(db, user, course)
    # Students never receive correct_index.
    if _can_manage(user, course):
        return QuizStaffOut.model_validate(quiz)
    return QuizStudentOut.model_validate(quiz)


@router.put("/quizzes/{quiz_id}", response_model=QuizStaffOut)
def update_quiz(
    quiz_id: int,
    body: QuizIn,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles("admin", "instructor")),
):
    quiz = _get_quiz(db, quiz_id)
    _require_manage(user, _get_course(db, quiz.course_id))
    quiz.title = body.title
    quiz.questions = _build_questions(body)
    db.commit()
    db.refresh(quiz)
    return quiz


@router.delete("/quizzes/{quiz_id}", status_code=204)
def delete_quiz(
    quiz_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles("admin", "instructor")),
):
    quiz = _get_quiz(db, quiz_id)
    _require_manage(user, _get_course(db, quiz.course_id))
    db.delete(quiz)
    db.commit()


@router.post("/quizzes/{quiz_id}/attempts", response_model=AttemptOut, status_code=201)
def submit_attempt(
    quiz_id: int,
    body: AttemptIn,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles("student")),
):
    quiz = _get_quiz(db, quiz_id)
    _require_access(db, user, _get_course(db, quiz.course_id))
    score, total = grade([q.correct_index for q in quiz.questions], body.answers)
    attempt = QuizAttempt(
        quiz_id=quiz.id,
        user_id=user.id,
        answers=body.answers,
        score=score,
        total=total,
        percent=percent(score, total),
    )
    db.add(attempt)
    db.commit()
    db.refresh(attempt)
    return attempt


@router.get("/quizzes/{quiz_id}/attempts", response_model=list[AttemptOut])
def attempt_history(
    quiz_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles("student")),
):
    quiz = _get_quiz(db, quiz_id)
    _require_access(db, user, _get_course(db, quiz.course_id))
    return (
        db.query(QuizAttempt)
        .filter(QuizAttempt.quiz_id == quiz.id, QuizAttempt.user_id == user.id)
        .order_by(QuizAttempt.id.desc())
        .all()
    )
