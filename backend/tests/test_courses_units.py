"""Direct unit tests that import and exercise the US-3 modules themselves."""
import pytest
from fastapi.security import HTTPAuthorizationCredentials

from app.core.deps import get_current_user, require_role
from app.core.errors import ForbiddenError, NotFoundError, UnauthorizedError
from app.core.security import create_access_token
from app.courses import router as courses_router
from app.courses import service
from app.courses.schemas import AssessmentInfo, CourseDetail, CourseSummary, LessonOut
from app.models import Assessment, Course, Lesson, Question


@pytest.fixture()
def seeded(db_session):
    c = Course(title="Python Basics", description="Loops and variables", status="published")
    c.lessons = [Lesson(title="Intro", position=1), Lesson(title="Loops", position=2)]
    c.assessment = Assessment(title="Quiz", pass_mark=75)
    c.assessment.questions = [Question(text="q", options=["a", "b"], correct_index=0)]
    other = Course(title="Hidden", description="python", status="draft")
    db_session.add_all([c, other])
    db_session.commit()
    return c, other


def test_us3_ac1_service_list_published_filters_and_hides_drafts(db_session, seeded):
    assert [x.title for x in service.list_published(db_session)] == ["Python Basics"]
    assert [x.title for x in service.list_published(db_session, "loops")] == ["Python Basics"]
    assert service.list_published(db_session, "nomatch") == []
    assert service.list_published(db_session, "  ")[0].lesson_count == 2


def test_us3_ac1_router_list_courses_calls_service(db_session, seeded):
    result = courses_router.list_courses(q="python", db=db_session)
    assert [x.title for x in result] == ["Python Basics"]


def test_us3_ac2_service_get_published_returns_detail(db_session, seeded):
    course, _ = seeded
    detail = service.get_published(db_session, course.id)
    assert detail.description == "Loops and variables"
    assert [lesson.title for lesson in detail.lessons] == ["Intro", "Loops"]
    assert detail.assessment == AssessmentInfo(title="Quiz", pass_mark=75, question_count=1)


def test_us3_ac2_service_get_published_missing_or_draft_raises(db_session, seeded):
    _, draft = seeded
    with pytest.raises(NotFoundError):
        service.get_published(db_session, draft.id)
    with pytest.raises(NotFoundError):
        service.get_published(db_session, 424242)


def test_us3_ac2_router_get_course_returns_detail(db_session, seeded):
    course, _ = seeded
    assert courses_router.get_course(course.id, db=db_session).title == "Python Basics"
    with pytest.raises(NotFoundError):
        courses_router.get_course(999, db=db_session)


def test_us3_ac2_schemas_build_models():
    summary = CourseSummary(id=1, title="t", description="d", lesson_count=0)
    detail = CourseDetail(id=1, title="t", description="d", lessons=[LessonOut(id=1, title="l", position=1)])
    assert summary.lesson_count == 0
    assert detail.assessment is None
    assert detail.lessons[0].position == 1


def test_us3_ac1_get_current_user_accepts_valid_token(db_session, learner):
    token = create_access_token(learner.id, learner.role)
    creds = HTTPAuthorizationCredentials(scheme="Bearer", credentials=token)
    assert get_current_user(creds=creds, db=db_session).id == learner.id


def test_us3_ac1_get_current_user_rejects_missing_bad_and_unknown(db_session):
    with pytest.raises(UnauthorizedError):
        get_current_user(creds=None, db=db_session)
    bad = HTTPAuthorizationCredentials(scheme="Bearer", credentials="junk")
    with pytest.raises(UnauthorizedError):
        get_current_user(creds=bad, db=db_session)
    ghost = HTTPAuthorizationCredentials(scheme="Bearer", credentials=create_access_token(777, "learner"))
    with pytest.raises(UnauthorizedError):
        get_current_user(creds=ghost, db=db_session)


def test_us3_ac1_require_role_allows_and_blocks(learner):
    assert require_role("learner")(user=learner) is learner
    with pytest.raises(ForbiddenError):
        require_role("admin")(user=learner)
