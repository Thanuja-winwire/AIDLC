from app.certificates.service import issue_if_eligible
from app.core.security import create_access_token
from app.models import (
    Assessment,
    Attempt,
    Certificate,
    Course,
    Enrollment,
    Lesson,
    LessonProgress,
    User,
)


def _course(db, with_assessment=True, lessons=2):
    course = Course(title="Python Basics", status="published")
    db.add(course)
    db.flush()
    ls = [Lesson(course_id=course.id, title=f"L{i}", position=i) for i in range(lessons)]
    db.add_all(ls)
    if with_assessment:
        db.add(Assessment(course_id=course.id, title="Final", pass_mark=70))
    db.commit()
    return course, ls


def _enroll(db, user, course):
    e = Enrollment(user_id=user.id, course_id=course.id)
    db.add(e)
    db.commit()
    return e


def _complete(db, enrollment, lessons):
    for lesson in lessons:
        db.add(LessonProgress(enrollment_id=enrollment.id, lesson_id=lesson.id))
    db.commit()


def _attempt(db, enrollment, course, passed):
    db.add(
        Attempt(
            enrollment_id=enrollment.id,
            assessment_id=course.assessment.id,
            score=90 if passed else 20,
            passed=passed,
        )
    )
    db.commit()


def _headers(user):
    return {"Authorization": f"Bearer {create_access_token(user.id, user.role)}"}


def test_issued_when_lessons_done_and_assessment_passed(db_session, learner):
    course, lessons = _course(db_session)
    e = _enroll(db_session, learner, course)
    _complete(db_session, e, lessons)
    _attempt(db_session, e, course, True)
    cert = issue_if_eligible(db_session, e.id)
    assert cert is not None
    assert cert.certificate_code.startswith("CERT-")
    assert cert.learner_name == "Lena Learner"
    assert cert.course_title == "Python Basics"


def test_issued_for_lessons_only_course(db_session, learner):
    course, lessons = _course(db_session, with_assessment=False)
    e = _enroll(db_session, learner, course)
    _complete(db_session, e, lessons)
    assert issue_if_eligible(db_session, e.id) is not None


def test_not_issued_when_lessons_incomplete(db_session, learner):
    course, lessons = _course(db_session, with_assessment=False)
    e = _enroll(db_session, learner, course)
    _complete(db_session, e, lessons[:1])
    assert issue_if_eligible(db_session, e.id) is None
    assert db_session.query(Certificate).count() == 0


def test_not_issued_when_assessment_failed_or_missing_attempt(db_session, learner):
    course, lessons = _course(db_session)
    e = _enroll(db_session, learner, course)
    _complete(db_session, e, lessons)
    assert issue_if_eligible(db_session, e.id) is None
    _attempt(db_session, e, course, False)
    assert issue_if_eligible(db_session, e.id) is None


def test_issue_is_idempotent(db_session, learner):
    course, lessons = _course(db_session, with_assessment=False)
    e = _enroll(db_session, learner, course)
    _complete(db_session, e, lessons)
    first = issue_if_eligible(db_session, e.id)
    second = issue_if_eligible(db_session, e.id)
    assert first.id == second.id
    assert first.certificate_code == second.certificate_code
    assert db_session.query(Certificate).count() == 1


def _earn(db, user):
    course, lessons = _course(db, with_assessment=False)
    e = _enroll(db, user, course)
    _complete(db, e, lessons)
    return issue_if_eligible(db, e.id)


def test_list_shows_only_own_certificates(client, db_session, learner, auth_headers):
    cert = _earn(db_session, learner)
    other = User(email="o@example.com", name="Other", role="learner")
    db_session.add(other)
    db_session.commit()
    _earn(db_session, other)
    res = client.get("/api/certificates/me", headers=auth_headers)
    assert res.status_code == 200
    body = res.json()
    assert [c["id"] for c in body] == [cert.id]
    assert body[0]["certificate_code"] == cert.certificate_code


def test_list_requires_auth(client):
    assert client.get("/api/certificates/me").status_code == 401


def test_pdf_download_contains_details(client, db_session, learner, auth_headers):
    cert = _earn(db_session, learner)
    res = client.get(f"/api/certificates/{cert.id}/pdf", headers=auth_headers)
    assert res.status_code == 200
    assert res.headers["content-type"] == "application/pdf"
    assert res.content.startswith(b"%PDF")
    assert cert.certificate_code in res.headers["content-disposition"]


def test_pdf_forbidden_for_other_learner_allowed_for_admin(client, db_session, learner):
    cert = _earn(db_session, learner)
    other = User(email="o@example.com", name="Other", role="learner")
    admin = User(email="a@example.com", name="Admin", role="admin")
    db_session.add_all([other, admin])
    db_session.commit()
    assert (
        client.get(f"/api/certificates/{cert.id}/pdf", headers=_headers(other)).status_code
        == 403
    )
    assert (
        client.get(f"/api/certificates/{cert.id}/pdf", headers=_headers(admin)).status_code
        == 200
    )


def test_pdf_not_found(client, auth_headers):
    assert client.get("/api/certificates/999/pdf", headers=auth_headers).status_code == 404
