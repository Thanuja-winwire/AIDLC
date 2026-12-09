import pytest

from app.models import Assessment, Course, Enrollment, Question


@pytest.fixture()
def quiz_course(db_session, learner):
    course = Course(title="Python Basics", description="", status="published")
    course.assessment = Assessment(title="Python Quiz", pass_mark=70)
    course.assessment.questions = [
        Question(text="Q1", options=["a", "b", "c"], correct_index=1),
        Question(text="Q2", options=["a", "b"], correct_index=0),
        Question(text="Q3", options=["a", "b"], correct_index=1),
        Question(text="Q4", options=["a", "b"], correct_index=0),
    ]
    db_session.add(course)
    db_session.commit()
    db_session.add(Enrollment(user_id=learner.id, course_id=course.id))
    db_session.commit()
    return course


def _answers(course, picks):
    ids = sorted(q.id for q in course.assessment.questions)
    return {"answers": {str(qid): pick for qid, pick in zip(ids, picks)}}


def _submit(client, headers, course, picks):
    return client.post(
        f"/api/courses/{course.id}/attempts", json=_answers(course, picks), headers=headers
    )


def test_us6_ac1_all_correct_scores_100_and_passes(client, auth_headers, quiz_course):
    res = _submit(client, auth_headers, quiz_course, [1, 0, 1, 0])
    assert res.status_code == 201
    body = res.json()
    assert body["score"] == 100
    assert body["passed"] is True
    assert body["pass_mark"] == 70
    assert body["certificate_id"] is None


def test_us6_ac1_below_pass_mark_fails(client, auth_headers, quiz_course):
    body = _submit(client, auth_headers, quiz_course, [1, 0, 0, 1]).json()
    assert body["score"] == 50
    assert body["passed"] is False


def test_us6_ac1_exactly_at_pass_mark_passes(client, db_session, auth_headers, quiz_course):
    quiz_course.assessment.pass_mark = 75
    db_session.commit()
    body = _submit(client, auth_headers, quiz_course, [1, 0, 1, 1]).json()
    assert body["score"] == 75
    assert body["passed"] is True


def test_us6_ac1_unanswered_questions_count_as_wrong(client, auth_headers, quiz_course):
    res = client.post(
        f"/api/courses/{quiz_course.id}/attempts", json={"answers": {}}, headers=auth_headers
    )
    assert res.status_code == 201
    assert res.json()["score"] == 0


def test_us6_ac1_retake_is_allowed_and_creates_new_attempt(client, auth_headers, quiz_course):
    first = _submit(client, auth_headers, quiz_course, [0, 1, 0, 1]).json()
    second = _submit(client, auth_headers, quiz_course, [1, 0, 1, 0]).json()
    assert first["score"] == 0
    assert second["score"] == 100
    assert first["id"] != second["id"]


def test_us6_ac2_summary_shows_best_and_latest(client, auth_headers, quiz_course):
    _submit(client, auth_headers, quiz_course, [1, 0, 1, 0])  # 100
    _submit(client, auth_headers, quiz_course, [0, 1, 0, 1])  # 0
    res = client.get(f"/api/courses/{quiz_course.id}/attempts/summary", headers=auth_headers)
    assert res.status_code == 200
    assert res.json() == {"best_score": 100, "latest_score": 0, "attempt_count": 2, "passed": True}


def test_us6_ac2_summary_without_attempts_is_empty(client, auth_headers, quiz_course):
    body = client.get(
        f"/api/courses/{quiz_course.id}/attempts/summary", headers=auth_headers
    ).json()
    assert body == {"best_score": None, "latest_score": None, "attempt_count": 0, "passed": False}


def test_us6_ac3_quiz_payload_has_no_correct_answer(client, auth_headers, quiz_course):
    res = client.get(f"/api/courses/{quiz_course.id}/quiz", headers=auth_headers)
    assert res.status_code == 200
    body = res.json()
    assert len(body["questions"]) == 4
    assert body["questions"][0]["options"] == [
        {"id": 0, "text": "a"},
        {"id": 1, "text": "b"},
        {"id": 2, "text": "c"},
    ]
    raw = res.text
    assert "correct_index" not in raw
    assert "is_correct" not in raw


def test_us6_quiz_requires_enrolment(client, db_session, auth_headers, quiz_course, learner):
    db_session.query(Enrollment).delete()
    db_session.commit()
    assert client.get(f"/api/courses/{quiz_course.id}/quiz", headers=auth_headers).status_code == 403
    assert _submit(client, auth_headers, quiz_course, [1, 0, 1, 0]).status_code == 403


def test_us6_quiz_requires_token(client, quiz_course):
    assert client.get(f"/api/courses/{quiz_course.id}/quiz").status_code == 401


def test_us6_quiz_missing_course_or_assessment_is_404(client, db_session, auth_headers, learner):
    assert client.get("/api/courses/9999/quiz", headers=auth_headers).status_code == 404
    bare = Course(title="No Quiz", status="published")
    db_session.add(bare)
    db_session.commit()
    db_session.add(Enrollment(user_id=learner.id, course_id=bare.id))
    db_session.commit()
    assert client.get(f"/api/courses/{bare.id}/quiz", headers=auth_headers).status_code == 404
