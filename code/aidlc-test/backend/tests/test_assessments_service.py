import pytest

from app.assessments import router as assessments_router
from app.assessments import service
from app.assessments.schemas import AttemptIn, AttemptSummary, QuizOut
from app.core.errors import ForbiddenError, NotFoundError
from app.models import Assessment, Course, Enrollment, Question


@pytest.fixture()
def course(db_session, learner):
    c = Course(title="Svc", description="", status="published")
    c.assessment = Assessment(title="Svc Quiz", pass_mark=60)
    c.assessment.questions = [
        Question(text="Q1", options=["a", "b"], correct_index=1),
        Question(text="Q2", options=["a", "b"], correct_index=0),
    ]
    db_session.add(c)
    db_session.commit()
    db_session.add(Enrollment(user_id=learner.id, course_id=c.id))
    db_session.commit()
    return c


def test_us6_ac1_service_grades_and_records_attempt(db_session, learner, course):
    ids = sorted(q.id for q in course.assessment.questions)
    out = service.submit_attempt(db_session, learner, course.id, {ids[0]: 1, ids[1]: 0})
    assert out.score == 100
    assert out.passed is True
    partial = service.submit_attempt(db_session, learner, course.id, {ids[0]: 1})
    assert partial.score == 50
    assert partial.passed is False


def test_us6_ac2_service_summary_tracks_best_and_latest(db_session, learner, course):
    empty = service.get_summary(db_session, learner, course.id)
    assert empty.attempt_count == 0 and empty.best_score is None
    ids = sorted(q.id for q in course.assessment.questions)
    service.submit_attempt(db_session, learner, course.id, {ids[0]: 1, ids[1]: 0})
    service.submit_attempt(db_session, learner, course.id, {})
    s = service.get_summary(db_session, learner, course.id)
    assert isinstance(s, AttemptSummary)
    assert (s.best_score, s.latest_score, s.attempt_count, s.passed) == (100, 0, 2, True)


def test_us6_ac3_service_quiz_hides_correct_answers(db_session, learner, course):
    quiz = service.get_quiz(db_session, learner, course.id)
    assert isinstance(quiz, QuizOut)
    dumped = quiz.model_dump_json()
    assert "correct_index" not in dumped
    assert [o.id for o in quiz.questions[0].options] == [0, 1]


def test_us6_service_rejects_unenrolled_and_missing(db_session, learner, course):
    db_session.query(Enrollment).delete()
    db_session.commit()
    with pytest.raises(ForbiddenError):
        service.get_quiz(db_session, learner, course.id)
    with pytest.raises(NotFoundError):
        service.get_quiz(db_session, learner, 9999)


def test_us6_schema_defaults_and_router_exposed():
    assert AttemptIn().answers == {}
    assert AttemptIn(answers={"3": 1}).answers == {3: 1}
    assert assessments_router.router is not None
