from datetime import datetime

import pytest

from app import models
from app.config import settings
from app.services import certificate_service as svc


@pytest.fixture(autouse=True)
def storage(tmp_path, monkeypatch):
    monkeypatch.setattr(settings, "STORAGE_DIR", str(tmp_path))
    return tmp_path


def _setup(db, make_user, make_course, lessons=2):
    instructor = make_user("instructor")
    student = make_user("student", name="Ada Lovelace")
    course = make_course(instructor, lessons=lessons, title="Intro to Math")
    db.add(models.Enrollment(student_id=student.id, course_id=course.id))
    db.commit()
    return student, course


def _complete(db, student, course, count=None):
    lessons = db.query(models.Lesson).filter(models.Lesson.course_id == course.id).all()
    for lesson in lessons[:count]:
        db.add(models.LessonCompletion(student_id=student.id, lesson_id=lesson.id))
    db.commit()


def test_us11_ac1_issue_once_with_unique_code(db, make_user, make_course):
    student, course = _setup(db, make_user, make_course)
    _complete(db, student, course)
    first = svc.issue_if_complete(db, student.id, course.id)
    second = svc.issue_if_complete(db, student.id, course.id)
    assert first is not None and first.code
    assert second.id == first.id
    assert db.query(models.Certificate).count() == 1


def test_us11_ac1_codes_are_unique_across_certificates(db, make_user, make_course):
    s1, course = _setup(db, make_user, make_course)
    s2 = make_user("student")
    db.add(models.Enrollment(student_id=s2.id, course_id=course.id))
    db.commit()
    _complete(db, s1, course)
    _complete(db, s2, course)
    a = svc.issue_if_complete(db, s1.id, course.id)
    b = svc.issue_if_complete(db, s2.id, course.id)
    assert a.code != b.code


def test_us11_ac4_not_issued_below_100_percent(db, make_user, make_course):
    student, course = _setup(db, make_user, make_course)
    _complete(db, student, course, count=1)
    assert svc.issue_if_complete(db, student.id, course.id) is None
    assert db.query(models.Certificate).count() == 0


def test_not_issued_for_empty_course_or_unenrolled(db, make_user, make_course):
    student, course = _setup(db, make_user, make_course, lessons=0)
    assert svc.issue_if_complete(db, student.id, course.id) is None
    other = make_user("student")
    assert svc.issue_if_complete(db, other.id, course.id) is None


def test_quizzes_and_assignments_count_towards_completion(db, make_user, make_course):
    student, course = _setup(db, make_user, make_course, lessons=1)
    quiz = models.Quiz(course_id=course.id, title="Q")
    assignment = models.Assignment(course_id=course.id, title="A")
    db.add_all([quiz, assignment])
    db.commit()
    _complete(db, student, course)
    assert svc.issue_if_complete(db, student.id, course.id) is None
    db.add(models.QuizAttempt(quiz_id=quiz.id, user_id=student.id, answers=[0], score=0, total=1, percent=0))
    db.commit()
    assert svc.issue_if_complete(db, student.id, course.id) is None
    db.add(models.Submission(assignment_id=assignment.id, student_id=student.id, text="done"))
    db.commit()
    assert svc.issue_if_complete(db, student.id, course.id) is not None


def test_us11_ac2_pdf_is_valid_and_reused(db, make_user, make_course):
    student, course = _setup(db, make_user, make_course)
    _complete(db, student, course)
    cert = svc.issue_if_complete(db, student.id, course.id)
    path = svc.render_pdf(db, cert)
    data = path.read_bytes()
    assert data.startswith(b"%PDF") and len(data) > 500
    assert svc.render_pdf(db, cert).read_bytes() == data


def test_render_pdf_regenerates_when_file_is_missing(db, make_user, make_course):
    student, course = _setup(db, make_user, make_course)
    _complete(db, student, course)
    cert = svc.issue_if_complete(db, student.id, course.id)
    path = svc.render_pdf(db, cert)
    path.unlink()
    assert svc.render_pdf(db, cert).read_bytes().startswith(b"%PDF")


def test_us11_ac3_verify_returns_details_or_none(db, make_user, make_course):
    student, course = _setup(db, make_user, make_course)
    _complete(db, student, course)
    cert = svc.issue_if_complete(db, student.id, course.id)
    result = svc.verify(db, cert.code.lower())
    assert result["valid"] is True
    assert result["student_name"] == "Ada Lovelace"
    assert result["course_title"] == "Intro to Math"
    assert isinstance(result["issued_at"], datetime)
    assert svc.verify(db, "NOPE") is None
