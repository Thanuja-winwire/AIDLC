def test_us4_ac1_enroll_appears_in_my_courses(client, make_user, make_course, auth):
    learner = make_user("learner")
    course = make_course(lessons=3)
    r = client.post("/api/enrollments", json={"course_id": course.id}, headers=auth(learner))
    assert r.status_code == 201
    assert r.json()["course_id"] == course.id

    mine = client.get("/api/enrollments/me", headers=auth(learner))
    assert mine.status_code == 200
    body = mine.json()
    assert len(body) == 1
    assert body[0]["course_id"] == course.id
    assert body[0]["title"] == "Intro to Testing"
    assert body[0]["total_lessons"] == 3
    assert body[0]["percent_complete"] == 0
    assert body[0]["assessment_status"] == "none"
    assert body[0]["certificate_id"] is None


def test_us4_ac1_duplicate_enrollment_rejected(client, make_user, make_course, auth):
    learner = make_user("learner")
    course = make_course()
    h = auth(learner)
    assert client.post("/api/enrollments", json={"course_id": course.id}, headers=h).status_code == 201
    dup = client.post("/api/enrollments", json={"course_id": course.id}, headers=h)
    assert dup.status_code == 409
    assert "already enrolled" in dup.json()["detail"]
    assert len(client.get("/api/enrollments/me", headers=h).json()) == 1


def test_us4_ac1_unknown_or_unpublished_course_is_404(client, make_user, make_course, auth):
    learner = make_user("learner")
    draft = make_course(published=False)
    h = auth(learner)
    assert client.post("/api/enrollments", json={"course_id": draft.id}, headers=h).status_code == 404
    assert client.post("/api/enrollments", json={"course_id": 9999}, headers=h).status_code == 404


def test_us4_ac1_only_learners_can_enroll(client, make_user, make_course, auth):
    course = make_course()
    body = {"course_id": course.id}
    assert client.post("/api/enrollments", json=body).status_code == 401
    for role in ("instructor", "admin"):
        r = client.post("/api/enrollments", json=body, headers=auth(make_user(role)))
        assert r.status_code == 403


def test_us4_ac1_invalid_body_is_422(client, make_user, auth):
    r = client.post("/api/enrollments", json={}, headers=auth(make_user("learner")))
    assert r.status_code == 422
    assert isinstance(r.json()["detail"], str)


def test_us4_ac2_unenroll_removes_course_from_list(client, make_user, make_course, auth):
    learner = make_user("learner")
    course = make_course()
    h = auth(learner)
    client.post("/api/enrollments", json={"course_id": course.id}, headers=h)
    r = client.delete(f"/api/enrollments/{course.id}", headers=h)
    assert r.status_code == 204
    assert client.get("/api/enrollments/me", headers=h).json() == []
    # can enroll again afterwards
    assert client.post("/api/enrollments", json={"course_id": course.id}, headers=h).status_code == 201


def test_us4_ac2_unenroll_when_not_enrolled_is_404(client, make_user, make_course, auth):
    course = make_course()
    r = client.delete(f"/api/enrollments/{course.id}", headers=auth(make_user("learner")))
    assert r.status_code == 404


def test_us4_ac2_unenroll_only_affects_own_enrollment(client, make_user, make_course, auth):
    a, b = make_user("learner"), make_user("learner")
    course = make_course()
    for u in (a, b):
        client.post("/api/enrollments", json={"course_id": course.id}, headers=auth(u))
    assert client.delete(f"/api/enrollments/{course.id}", headers=auth(a)).status_code == 204
    assert len(client.get("/api/enrollments/me", headers=auth(b)).json()) == 1
