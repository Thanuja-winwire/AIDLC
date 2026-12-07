"""US-5 Enrollment (FR4) tests. Tags AC1-AC4 map to the story's acceptance criteria."""
from fastapi import Depends

from app import models
from app.deps import require_course_access


def test_ac1_student_enrolls_in_published_course(client, make_user, make_course, auth):
    instructor, student = make_user("instructor"), make_user("student")
    course = make_course(instructor)
    r = client.post(f"/api/courses/{course.id}/enroll", headers=auth(student))
    assert r.status_code == 201
    assert r.json()["course_id"] == course.id


def test_ac1_duplicate_enrollment_conflicts(client, make_user, make_course, auth):
    instructor, student = make_user("instructor"), make_user("student")
    course = make_course(instructor)
    client.post(f"/api/courses/{course.id}/enroll", headers=auth(student))
    r = client.post(f"/api/courses/{course.id}/enroll", headers=auth(student))
    assert r.status_code == 409


def test_ac1_draft_or_unknown_course_is_404(client, make_user, make_course, auth):
    instructor, student = make_user("instructor"), make_user("student")
    draft = make_course(instructor, status="draft")
    assert client.post(f"/api/courses/{draft.id}/enroll", headers=auth(student)).status_code == 404
    assert client.post("/api/courses/9999/enroll", headers=auth(student)).status_code == 404


def test_ac1_requires_student_role_and_auth(client, make_user, make_course, auth):
    instructor = make_user("instructor")
    course = make_course(instructor)
    assert client.post(f"/api/courses/{course.id}/enroll").status_code == 401
    r = client.post(f"/api/courses/{course.id}/enroll", headers=auth(instructor))
    assert r.status_code == 403


def test_ac2_access_guard_blocks_unenrolled_and_allows_enrolled(
    app, client, make_user, make_course, auth
):
    @app.get("/api/test-only/courses/{course_id}/content")
    def content(course=Depends(require_course_access)):
        return {"course_id": course.id}

    instructor, student, other = make_user("instructor"), make_user("student"), make_user("student")
    admin = make_user("admin")
    course = make_course(instructor)
    url = f"/api/test-only/courses/{course.id}/content"

    assert client.get(url, headers=auth(student)).status_code == 403
    client.post(f"/api/courses/{course.id}/enroll", headers=auth(student))
    assert client.get(url, headers=auth(student)).status_code == 200
    assert client.get(url, headers=auth(other)).status_code == 403
    assert client.get(url, headers=auth(instructor)).status_code == 200
    assert client.get(url, headers=auth(admin)).status_code == 200
    assert client.get("/api/test-only/courses/9999/content", headers=auth(student)).status_code == 404


def test_ac3_my_enrollments_with_progress(client, db_session, make_user, make_course, auth):
    instructor, student = make_user("instructor"), make_user("student")
    course = make_course(instructor, lessons=4)
    client.post(f"/api/courses/{course.id}/enroll", headers=auth(student))
    lesson_ids = [lesson.id for lesson in course.lessons][:1]
    for lid in lesson_ids:
        db_session.add(models.LessonCompletion(student_id=student.id, lesson_id=lid))
    db_session.commit()

    r = client.get("/api/enrollments/me", headers=auth(student))
    assert r.status_code == 200
    body = r.json()
    assert len(body) == 1
    assert body[0]["course"]["id"] == course.id
    assert body[0]["progress"] == {"completed_items": 1, "total_items": 4, "percent": 25}
    assert body[0]["certificate_code"] is None


def test_ac3_empty_for_new_student_and_zero_lessons(client, make_user, make_course, auth):
    instructor, student = make_user("instructor"), make_user("student")
    assert client.get("/api/enrollments/me", headers=auth(student)).json() == []
    course = make_course(instructor, lessons=0)
    client.post(f"/api/courses/{course.id}/enroll", headers=auth(student))
    body = client.get("/api/enrollments/me", headers=auth(student)).json()
    assert body[0]["progress"]["percent"] == 0


def test_ac3_includes_certificate_code(client, db_session, make_user, make_course, auth):
    instructor, student = make_user("instructor"), make_user("student")
    course = make_course(instructor)
    client.post(f"/api/courses/{course.id}/enroll", headers=auth(student))
    db_session.add(models.Certificate(code="CERT-1", student_id=student.id, course_id=course.id))
    db_session.commit()
    body = client.get("/api/enrollments/me", headers=auth(student)).json()
    assert body[0]["certificate_code"] == "CERT-1"


def test_ac4_roster_for_owner_and_admin_only(client, make_user, make_course, auth):
    owner, other_instructor = make_user("instructor"), make_user("instructor")
    student, admin = make_user("student", name="Sam"), make_user("admin")
    course = make_course(owner, lessons=2)
    client.post(f"/api/courses/{course.id}/enroll", headers=auth(student))
    url = f"/api/courses/{course.id}/roster"

    r = client.get(url, headers=auth(owner))
    assert r.status_code == 200
    assert r.json()[0]["name"] == "Sam"
    assert r.json()[0]["percent"] == 0
    assert client.get(url, headers=auth(admin)).status_code == 200
    assert client.get(url, headers=auth(other_instructor)).status_code == 403
    assert client.get(url, headers=auth(student)).status_code == 403
    assert client.get("/api/courses/9999/roster", headers=auth(admin)).status_code == 404
