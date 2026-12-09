def _payload(**over):
    body = {
        "title": "Final quiz",
        "pass_mark": 80,
        "questions": [
            {
                "text": "2 + 2?",
                "options": [
                    {"text": "3", "is_correct": False},
                    {"text": "4", "is_correct": True},
                ],
            },
            {
                "text": "Capital of France?",
                "options": [
                    {"text": "Paris", "is_correct": True},
                    {"text": "Rome", "is_correct": False},
                    {"text": "Madrid", "is_correct": False},
                ],
            },
        ],
    }
    body.update(over)
    return body


def _url(course):
    return f"/api/instructor/courses/{course.id}/assessment"


def _owner(course, db_session):
    from app.models import User

    return db_session.get(User, course.instructor_id)


def test_us9_ac1_create_and_read_back(client, make_course, auth, db_session):
    course = make_course()
    h = auth(_owner(course, db_session))
    r = client.put(_url(course), json=_payload(), headers=h)
    assert r.status_code == 200
    body = r.json()
    assert body["title"] == "Final quiz"
    assert body["pass_mark"] == 80
    assert [q["text"] for q in body["questions"]] == ["2 + 2?", "Capital of France?"]
    assert [o["is_correct"] for o in body["questions"][0]["options"]] == [False, True]

    got = client.get(_url(course), headers=h)
    assert got.status_code == 200
    assert got.json() == body


def test_us9_ac1_pass_mark_defaults_to_70(client, make_course, auth, db_session):
    course = make_course()
    h = auth(_owner(course, db_session))
    payload = _payload()
    del payload["pass_mark"]
    r = client.put(_url(course), json=payload, headers=h)
    assert r.status_code == 200
    assert r.json()["pass_mark"] == 70


def test_us9_ac1_save_replaces_questions(client, make_course, auth, db_session):
    course = make_course()
    h = auth(_owner(course, db_session))
    client.put(_url(course), json=_payload(), headers=h)
    new = _payload(
        title="Short",
        questions=[
            {"text": "Only one", "options": [
                {"text": "a", "is_correct": True}, {"text": "b", "is_correct": False}]}
        ],
    )
    r = client.put(_url(course), json=new, headers=h)
    assert r.status_code == 200
    assert len(r.json()["questions"]) == 1
    again = client.get(_url(course), headers=h).json()
    assert again["title"] == "Short"
    assert len(again["questions"]) == 1


def test_us9_ac2_requires_two_options(client, make_course, auth, db_session):
    course = make_course()
    h = auth(_owner(course, db_session))
    bad = _payload(questions=[
        {"text": "Q", "options": [{"text": "only", "is_correct": True}]}])
    r = client.put(_url(course), json=bad, headers=h)
    assert r.status_code == 422
    assert "at least 2 options" in r.json()["detail"]
    assert client.get(_url(course), headers=h).status_code == 404


def test_us9_ac2_requires_exactly_one_correct(client, make_course, auth, db_session):
    course = make_course()
    h = auth(_owner(course, db_session))
    for flags in ([False, False], [True, True]):
        bad = _payload(questions=[{"text": "Q", "options": [
            {"text": "a", "is_correct": flags[0]}, {"text": "b", "is_correct": flags[1]}]}])
        r = client.put(_url(course), json=bad, headers=h)
        assert r.status_code == 422
        assert "exactly one correct" in r.json()["detail"]


def test_us9_ac2_pass_mark_must_be_0_to_100(client, make_course, auth, db_session):
    course = make_course()
    h = auth(_owner(course, db_session))
    for value in (-1, 101):
        assert client.put(_url(course), json=_payload(pass_mark=value), headers=h).status_code == 422


def test_us9_ac2_other_instructor_is_forbidden(client, make_course, make_user, auth):
    course = make_course()
    other = make_user("instructor")
    assert client.get(_url(course), headers=auth(other)).status_code == 403
    assert client.put(_url(course), json=_payload(), headers=auth(other)).status_code == 403


def test_us9_ac2_learner_forbidden_and_anonymous_unauthorized(client, make_course, make_user, auth):
    course = make_course()
    assert client.get(_url(course), headers=auth(make_user("learner"))).status_code == 403
    assert client.get(_url(course)).status_code == 401


def test_us9_ac2_get_404_when_no_assessment_or_course(client, make_course, auth, db_session):
    course = make_course()
    h = auth(_owner(course, db_session))
    assert client.get(_url(course), headers=h).status_code == 404
    assert client.get("/api/instructor/courses/9999/assessment", headers=h).status_code == 404
