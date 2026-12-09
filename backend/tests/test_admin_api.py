import pytest

from app.core.security import create_access_token
from app.models import Certificate, Course, Enrollment


def headers(user):
    return {"Authorization": f"Bearer {create_access_token(user.id, user.role)}"}


@pytest.fixture()
def admin_h(users):
    return headers(users["admin"])


@pytest.fixture()
def course(db_session, users):
    c = Course(title="Python 101", description="Intro", status="published", instructor_id=users["instructor"].id)
    db_session.add(c)
    db_session.commit()
    return c


def test_US11_AC1_search_create_edit_deactivate_users(client, admin_h, users):
    r = client.get("/api/admin/users", params={"q": "instructor"}, headers=admin_h)
    assert r.status_code == 200
    assert [u["email"] for u in r.json()] == ["instructor-user@example.com"]

    r = client.post(
        "/api/admin/users",
        json={"email": "new@example.com", "full_name": "New Person", "role": "learner", "password": "Password1!"},
        headers=admin_h,
    )
    assert r.status_code == 201
    new_id = r.json()["id"]
    assert r.json()["full_name"] == "New Person"

    dup = client.post(
        "/api/admin/users",
        json={"email": "NEW@example.com", "full_name": "Dup", "role": "learner", "password": "Password1!"},
        headers=admin_h,
    )
    assert dup.status_code == 400

    r = client.patch(f"/api/admin/users/{new_id}", json={"role": "instructor", "full_name": "Renamed"}, headers=admin_h)
    assert r.status_code == 200
    assert r.json()["role"] == "instructor" and r.json()["full_name"] == "Renamed"

    r = client.patch(f"/api/admin/users/{new_id}", json={"is_active": False}, headers=admin_h)
    assert r.json()["is_active"] is False

    assert client.patch("/api/admin/users/9999", json={"is_active": False}, headers=admin_h).status_code == 404


def test_US11_AC1_admin_cannot_deactivate_self(client, admin_h, users):
    r = client.patch(f"/api/admin/users/{users['admin'].id}", json={"is_active": False}, headers=admin_h)
    assert r.status_code == 400


def test_US11_AC2_edit_unpublish_delete_courses(client, admin_h, course, users, db_session):
    db_session.add(Enrollment(user_id=users["learner"].id, course_id=course.id))
    db_session.commit()

    r = client.get("/api/admin/courses", headers=admin_h)
    assert r.status_code == 200
    assert r.json()[0]["is_published"] is True
    assert r.json()[0]["enrollment_count"] == 1

    r = client.patch(f"/api/admin/courses/{course.id}", json={"title": "Python 102", "is_published": False}, headers=admin_h)
    assert r.status_code == 200
    assert r.json()["title"] == "Python 102" and r.json()["is_published"] is False

    assert client.delete(f"/api/admin/courses/{course.id}", headers=admin_h).status_code == 204
    assert client.get("/api/admin/courses", headers=admin_h).json() == []
    assert client.delete(f"/api/admin/courses/{course.id}", headers=admin_h).status_code == 404


def test_US11_AC3_totals(client, admin_h, course, users, db_session):
    db_session.add(Enrollment(user_id=users["learner"].id, course_id=course.id))
    db_session.add(
        Certificate(
            certificate_code="CERT-US11-0001",
            user_id=users["learner"].id,
            course_id=course.id,
            learner_name="Learner",
            course_title=course.title,
        )
    )
    db_session.commit()
    r = client.get("/api/admin/totals", headers=admin_h)
    assert r.status_code == 200
    assert r.json() == {"users": 3, "courses": 1, "enrollments": 1, "certificates": 1}


@pytest.mark.parametrize("path", ["/api/admin/totals", "/api/admin/users", "/api/admin/courses"])
def test_US11_admin_endpoints_reject_anonymous_and_non_admins(client, users, path):
    assert client.get(path).status_code == 401
    for role in ("learner", "instructor"):
        assert client.get(path, headers=headers(users[role])).status_code == 403
