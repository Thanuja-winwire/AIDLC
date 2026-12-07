import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app import models
from app.config import settings
from app.database import get_db
from app.routers import certificates
from app.services import certificate_service as svc


@pytest.fixture(autouse=True)
def storage(tmp_path, monkeypatch):
    monkeypatch.setattr(settings, "STORAGE_DIR", str(tmp_path))


@pytest.fixture()
def cert_client(db):
    """Mounts the certificates router on its own app, so the tests don't depend on main.py wiring."""
    app = FastAPI()
    app.include_router(certificates.router)

    def override():
        yield db

    app.dependency_overrides[get_db] = override
    with TestClient(app) as c:
        yield c


def _enrolled(db, make_user, make_course, lessons=10):
    instructor = make_user("instructor")
    student = make_user("student", name="Ada Lovelace")
    course = make_course(instructor, lessons=lessons, title="Intro to Math")
    db.add(models.Enrollment(student_id=student.id, course_id=course.id))
    db.commit()
    return student, course


def _complete(db, student, course, count):
    lessons = db.query(models.Lesson).filter(models.Lesson.course_id == course.id).all()
    for lesson in lessons[:count]:
        db.add(models.LessonCompletion(student_id=student.id, lesson_id=lesson.id))
    db.commit()


def test_us11_ac1_issued_once_at_100_percent_and_listed(cert_client, db, make_user, make_course, auth):
    student, course = _enrolled(db, make_user, make_course)
    _complete(db, student, course, 10)
    first = svc.issue_if_complete(db, student.id, course.id)
    again = svc.issue_if_complete(db, student.id, course.id)
    assert first.id == again.id
    assert db.query(models.Certificate).count() == 1
    r = cert_client.get("/api/certificates/me", headers=auth(student))
    assert r.status_code == 200
    body = r.json()
    assert len(body) == 1
    assert body[0]["code"] == first.code and body[0]["course_title"] == "Intro to Math"


def test_us11_ac2_redownload_returns_same_file_and_id(cert_client, db, make_user, make_course, auth):
    student, course = _enrolled(db, make_user, make_course, lessons=2)
    _complete(db, student, course, 2)
    cert = svc.issue_if_complete(db, student.id, course.id)
    url = f"/api/certificates/{cert.code}/download"
    one = cert_client.get(url, headers=auth(student))
    two = cert_client.get(url, headers=auth(student))
    assert one.status_code == 200 and one.headers["content-type"] == "application/pdf"
    assert one.content.startswith(b"%PDF")
    assert one.content == two.content
    assert cert_client.get("/api/certificates/me", headers=auth(student)).json()[0]["code"] == cert.code


def test_us11_ac3_public_verify_needs_no_login(cert_client, db, make_user, make_course):
    student, course = _enrolled(db, make_user, make_course, lessons=1)
    _complete(db, student, course, 1)
    cert = svc.issue_if_complete(db, student.id, course.id)
    r = cert_client.get(f"/api/certificates/verify/{cert.code}")
    assert r.status_code == 200
    body = r.json()
    assert body["valid"] is True
    assert body["student_name"] == "Ada Lovelace"
    assert body["course_title"] == "Intro to Math"
    assert body["issued_at"]
    assert cert_client.get("/api/certificates/verify/DOESNOTEXIST").status_code == 404


def test_us11_ac4_no_certificate_at_90_percent(cert_client, db, make_user, make_course, auth):
    student, course = _enrolled(db, make_user, make_course, lessons=10)
    _complete(db, student, course, 9)
    assert svc.issue_if_complete(db, student.id, course.id) is None
    assert cert_client.get("/api/certificates/me", headers=auth(student)).json() == []
    r = cert_client.get("/api/certificates/ABCDEF/download", headers=auth(student))
    assert r.status_code == 404


def test_download_is_limited_to_the_owner(cert_client, db, make_user, make_course, auth):
    student, course = _enrolled(db, make_user, make_course, lessons=1)
    _complete(db, student, course, 1)
    cert = svc.issue_if_complete(db, student.id, course.id)
    other = make_user("student")
    assert cert_client.get(f"/api/certificates/{cert.code}/download", headers=auth(other)).status_code == 404
    assert cert_client.get(f"/api/certificates/{cert.code}/download").status_code == 401
