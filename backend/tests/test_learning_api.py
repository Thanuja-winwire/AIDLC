from app.models import Enrollment


def _enroll(db, learner, course):
    db.add(Enrollment(user_id=learner.id, course_id=course.id))
    db.commit()


def test_us5_ac1_complete_lesson_updates_percent(client, db_session, make_user, make_course, auth):
    learner = make_user("learner")
    course = make_course(lessons=3)
    _enroll(db_session, learner, course)
    h = auth(learner)

    view = client.get(f"/api/learn/courses/{course.id}", headers=h)
    assert view.status_code == 200
    body = view.json()
    assert body["percent_complete"] == 0
    assert [lesson["completed"] for lesson in body["lessons"]] == [False, False, False]

    r = client.post(f"/api/lessons/{body['lessons'][0]['id']}/complete", headers=h)
    assert r.status_code == 200
    assert r.json()["percent_complete"] == 33
    assert r.json()["completed_lessons"] == 1

    again = client.get(f"/api/learn/courses/{course.id}", headers=h).json()
    assert again["lessons"][0]["completed"] is True
    assert again["percent_complete"] == 33


def test_us5_ac1_completion_is_idempotent(client, db_session, make_user, make_course, auth):
    learner = make_user("learner")
    course = make_course(lessons=2)
    _enroll(db_session, learner, course)
    h = auth(learner)
    lesson_id = client.get(f"/api/learn/courses/{course.id}", headers=h).json()["lessons"][0]["id"]
    first = client.post(f"/api/lessons/{lesson_id}/complete", headers=h).json()
    second = client.post(f"/api/lessons/{lesson_id}/complete", headers=h).json()
    assert first["percent_complete"] == second["percent_complete"] == 50
    assert second["completed_lessons"] == 1


def test_us5_ac1_dashboard_shows_progress(client, db_session, make_user, make_course, auth):
    learner = make_user("learner")
    course = make_course(lessons=2)
    _enroll(db_session, learner, course)
    h = auth(learner)
    lessons = client.get(f"/api/learn/courses/{course.id}", headers=h).json()["lessons"]
    for lesson in lessons:
        client.post(f"/api/lessons/{lesson['id']}/complete", headers=h)
    mine = client.get("/api/enrollments/me", headers=h).json()
    assert mine[0]["percent_complete"] == 100
    assert mine[0]["completed_lessons"] == 2
    assert mine[0]["total_lessons"] == 2


def test_us5_ac1_progress_is_per_learner(client, db_session, make_user, make_course, auth):
    a, b = make_user("learner"), make_user("learner")
    course = make_course(lessons=2)
    _enroll(db_session, a, course)
    _enroll(db_session, b, course)
    lesson_id = client.get(f"/api/learn/courses/{course.id}", headers=auth(a)).json()["lessons"][0]["id"]
    client.post(f"/api/lessons/{lesson_id}/complete", headers=auth(a))
    assert client.get("/api/enrollments/me", headers=auth(b)).json()[0]["percent_complete"] == 0


def test_us5_ac2_not_enrolled_gets_403(client, db_session, make_user, make_course, auth):
    learner = make_user("learner")
    other = make_user("learner")
    course = make_course(lessons=2)
    _enroll(db_session, other, course)
    lesson_id = client.get(f"/api/learn/courses/{course.id}", headers=auth(other)).json()["lessons"][0]["id"]

    h = auth(learner)
    assert client.get(f"/api/learn/courses/{course.id}", headers=h).status_code == 403
    assert client.post(f"/api/lessons/{lesson_id}/complete", headers=h).status_code == 403
    assert client.get("/api/enrollments/me", headers=h).json() == []


def test_us5_ac2_unknown_ids_are_404_and_auth_required(client, make_user, make_course, auth):
    h = auth(make_user("learner"))
    assert client.get("/api/learn/courses/9999", headers=h).status_code == 404
    assert client.post("/api/lessons/9999/complete", headers=h).status_code == 404
    course = make_course()
    assert client.get(f"/api/learn/courses/{course.id}").status_code == 401
