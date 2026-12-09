import pytest

from app.core.security import create_access_token, hash_password
from app.models import (
    Attempt,
    Certificate,
    Course,
    Enrollment,
    Lesson,
    LessonProgress,
    User,
)


def _auth(user):
    return {"Authorization": f"Bearer {create_access_token(user.id, user.role)}"}


def _make_user(db, email, name, role):
    user = User(email=email, name=name, role=role, password_hash=hash_password("Password1!"))
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@pytest.fixture()
def course(db_session, users):
    course = Course(title="Python 101", status="published", instructor_id=users["instructor"].id)
    db_session.add(course)
    db_session.commit()
    for position in range(4):
        db_session.add(Lesson(course_id=course.id, title=f"Lesson {position}", position=position))
    db_session.commit()
    return course


@pytest.fixture()
def enrolled(db_session, course):
    """Two learners: Ada (2 of 4 lessons, scores 55 and 80, certified), Bob (no activity)."""
    ada = _make_user(db_session, "ada@example.com", "Ada Lovelace", "learner")
    bob = _make_user(db_session, "bob@example.com", "Bob Brown", "learner")
    ada_enrollment = Enrollment(user_id=ada.id, course_id=course.id)
    bob_enrollment = Enrollment(user_id=bob.id, course_id=course.id)
    db_session.add_all([ada_enrollment, bob_enrollment])
    db_session.commit()
    lessons = db_session.query(Lesson).filter_by(course_id=course.id).order_by(Lesson.position).all()
    for lesson in lessons[:2]:
        db_session.add(LessonProgress(enrollment_id=ada_enrollment.id, lesson_id=lesson.id))
    db_session.add(Attempt(enrollment_id=ada_enrollment.id, score=55, passed=False))
    db_session.add(Attempt(enrollment_id=ada_enrollment.id, score=80, passed=True))
    db_session.add(
        Certificate(
            enrollment_id=ada_enrollment.id,
            user_id=ada.id,
            learner_name=ada.name,
            course_title=course.title,
            certificate_code="CERT-ADA-1",
        )
    )
    db_session.commit()
    return {"ada": ada, "bob": bob}


def test_US10_AC1_roster_returns_progress_score_and_certificate(client, users, course, enrolled):
    response = client.get(f"/api/instructor/courses/{course.id}/roster", headers=_auth(users["instructor"]))
    assert response.status_code == 200
    rows = response.json()
    assert [r["full_name"] for r in rows] == ["Ada Lovelace", "Bob Brown"]
    ada, bob = rows
    assert ada["user_id"] == enrolled["ada"].id
    assert ada["email"] == "ada@example.com"
    assert ada["percent_complete"] == 50
    assert ada["best_score"] == 80
    assert ada["certificate_issued"] is True
    assert ada["enrolled_at"]
    assert bob["percent_complete"] == 0
    assert bob["best_score"] is None
    assert bob["certificate_issued"] is False


def test_US10_AC1_roster_is_empty_when_nobody_enrolled(client, users, course):
    response = client.get(f"/api/instructor/courses/{course.id}/roster", headers=_auth(users["instructor"]))
    assert response.status_code == 200
    assert response.json() == []


def test_US10_AC2_missing_course_returns_404(client, users):
    response = client.get("/api/instructor/courses/9999/roster", headers=_auth(users["instructor"]))
    assert response.status_code == 404


def test_US10_AC2_other_instructor_returns_403(client, db_session, course, enrolled):
    other = _make_user(db_session, "other@example.com", "Other Instructor", "instructor")
    response = client.get(f"/api/instructor/courses/{course.id}/roster", headers=_auth(other))
    assert response.status_code == 403


def test_US10_AC2_learner_returns_403(client, users, course):
    response = client.get(f"/api/instructor/courses/{course.id}/roster", headers=_auth(users["learner"]))
    assert response.status_code == 403


def test_US10_AC2_no_token_returns_401(client, course):
    assert client.get(f"/api/instructor/courses/{course.id}/roster").status_code == 401
