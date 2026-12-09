import pytest

from app.core.errors import ForbiddenError, NotFoundError
from app.instructor import router as instructor_router
from app.instructor import service
from app.instructor.schemas import RosterEntry
from app.models import (
    Attempt,
    Certificate,
    Course,
    Enrollment,
    Lesson,
    LessonProgress,
    User,
)


@pytest.fixture()
def seeded(db_session, users):
    instructor = users["instructor"]
    course = Course(title="Data 101", status="published", instructor_id=instructor.id)
    db_session.add(course)
    db_session.commit()
    lessons = [Lesson(course_id=course.id, title=f"L{i}", position=i) for i in range(4)]
    db_session.add_all(lessons)
    learner = users["learner"]
    enrollment = Enrollment(user_id=learner.id, course_id=course.id)
    db_session.add(enrollment)
    db_session.commit()
    for lesson in lessons[:3]:
        db_session.add(LessonProgress(enrollment_id=enrollment.id, lesson_id=lesson.id))
    db_session.add(Attempt(enrollment_id=enrollment.id, score=40, passed=False))
    db_session.add(Attempt(enrollment_id=enrollment.id, score=90, passed=True))
    db_session.add(
        Certificate(
            enrollment_id=enrollment.id,
            user_id=learner.id,
            learner_name=learner.name,
            course_title=course.title,
            certificate_code="CERT-SVC-1",
        )
    )
    db_session.commit()
    return {"course": course, "instructor": instructor, "learner": learner}


def test_US10_AC1_service_builds_roster_entries(db_session, seeded):
    rows = service.get_roster(db_session, seeded["course"].id, seeded["instructor"])
    assert len(rows) == 1
    entry = rows[0]
    assert isinstance(entry, RosterEntry)
    assert entry.user_id == seeded["learner"].id
    assert entry.full_name == seeded["learner"].name
    assert entry.email == seeded["learner"].email
    assert entry.percent_complete == 75
    assert entry.best_score == 90
    assert entry.certificate_issued is True
    assert entry.enrolled_at is not None


def test_US10_AC1_service_course_without_lessons_is_zero_percent(db_session, users):
    course = Course(title="Empty", status="draft", instructor_id=users["instructor"].id)
    db_session.add(course)
    db_session.commit()
    db_session.add(Enrollment(user_id=users["learner"].id, course_id=course.id))
    db_session.commit()
    rows = service.get_roster(db_session, course.id, users["instructor"])
    assert rows[0].percent_complete == 0
    assert rows[0].best_score is None
    assert rows[0].certificate_issued is False


def test_US10_AC2_service_missing_course_raises_not_found(db_session, users):
    with pytest.raises(NotFoundError):
        service.get_roster(db_session, 12345, users["instructor"])


def test_US10_AC2_service_other_instructor_raises_forbidden(db_session, seeded):
    other = User(email="other-inst@example.com", name="Other", role="instructor")
    db_session.add(other)
    db_session.commit()
    with pytest.raises(ForbiddenError):
        service.get_roster(db_session, seeded["course"].id, other)


def test_US10_AC2_router_is_mounted_under_instructor_prefix():
    paths = [route.path for route in instructor_router.router.routes]
    assert "/instructor/courses/{course_id}/roster" in paths
