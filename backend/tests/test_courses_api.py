def _create(client, headers, **overrides):
    payload = {"title": "Intro to Python", "description": "Learn the basics"}
    payload.update(overrides)
    return client.post("/api/courses", json=payload, headers=headers)


def test_US3_AC1_instructor_creates_draft_course_owned_by_them(client, make_user, auth):
    instructor = make_user("ins@example.com", "instructor")
    res = _create(client, auth(instructor))
    assert res.status_code == 201
    body = res.json()
    assert body["status"] == "draft"
    assert body["instructor_id"] == instructor.id
    assert body["title"] == "Intro to Python"


def test_US3_AC2_owner_publishes_draft_course(client, make_user, auth):
    instructor = make_user("ins@example.com", "instructor")
    headers = auth(instructor)
    course_id = _create(client, headers).json()["id"]
    res = client.put(f"/api/courses/{course_id}", json={"status": "published"}, headers=headers)
    assert res.status_code == 200
    assert res.json()["status"] == "published"


def test_US3_AC3_other_instructor_cannot_edit_or_delete(client, make_user, auth):
    owner = make_user("owner@example.com", "instructor")
    other = make_user("other@example.com", "instructor")
    course_id = _create(client, auth(owner)).json()["id"]
    res = client.put(f"/api/courses/{course_id}", json={"title": "Hijacked"}, headers=auth(other))
    assert res.status_code == 403
    res = client.delete(f"/api/courses/{course_id}", headers=auth(other))
    assert res.status_code == 403


def test_US3_AC4_admin_can_edit_and_delete_any_course(client, make_user, auth):
    owner = make_user("owner@example.com", "instructor")
    admin = make_user("admin@example.com", "admin")
    course_id = _create(client, auth(owner)).json()["id"]
    res = client.put(f"/api/courses/{course_id}", json={"title": "Admin edit"}, headers=auth(admin))
    assert res.status_code == 200
    assert res.json()["title"] == "Admin edit"
    res = client.delete(f"/api/courses/{course_id}", headers=auth(admin))
    assert res.status_code == 204
    res = client.put(f"/api/courses/{course_id}", json={"title": "Gone"}, headers=auth(admin))
    assert res.status_code == 404


def test_create_rejects_blank_title(client, make_user, auth):
    instructor = make_user("ins@example.com", "instructor")
    assert _create(client, auth(instructor), title="   ").status_code == 422


def test_create_rejects_invalid_status(client, make_user, auth):
    instructor = make_user("ins@example.com", "instructor")
    assert _create(client, auth(instructor), status="archived").status_code == 422


def test_student_cannot_create_course(client, make_user, auth):
    student = make_user("stu@example.com", "student")
    assert _create(client, auth(student)).status_code == 403


def test_missing_token_is_rejected(client):
    assert client.post("/api/courses", json={"title": "x"}).status_code in (401, 403)


def test_update_missing_course_returns_404(client, make_user, auth):
    instructor = make_user("ins@example.com", "instructor")
    res = client.put("/api/courses/999", json={"title": "Nope"}, headers=auth(instructor))
    assert res.status_code == 404


def test_delete_missing_course_returns_404(client, make_user, auth):
    instructor = make_user("ins@example.com", "instructor")
    assert client.delete("/api/courses/999", headers=auth(instructor)).status_code == 404


def test_owner_can_delete_own_course(client, make_user, auth):
    instructor = make_user("ins@example.com", "instructor")
    headers = auth(instructor)
    course_id = _create(client, headers).json()["id"]
    assert client.delete(f"/api/courses/{course_id}", headers=headers).status_code == 204
