import pytest

from app.models import Course, Enrollment

QUIZ = {
    "title": "Basics",
    "questions": [
        {"text": "2+2?", "options": ["3", "4"], "correct_index": 1},
        {"text": "Sky colour?", "options": ["blue", "green", "red"], "correct_index": 0},
    ],
}


@pytest.fixture()
def setup(db, make, login):
    instr = make("i@x.com", "instructor")
    stu = make("s@x.com", "student")
    course = Course(title="C", description="", instructor_id=instr.id, status="published")
    db.add(course)
    db.commit()
    db.add(Enrollment(student_id=stu.id, course_id=course.id))
    db.commit()
    return course, login("i@x.com"), login("s@x.com")


def test_us7_ac1_instructor_creates_quiz(client, setup):
    course, ih, _ = setup
    r = client.post(f"/api/courses/{course.id}/quizzes", json=QUIZ, headers=ih)
    assert r.status_code == 201
    assert len(r.json()["questions"]) == 2
    assert r.json()["questions"][0]["correct_index"] == 1


def test_us7_ac1_validation_rejects_bad_options(client, setup):
    course, ih, _ = setup
    bad = {"title": "t", "questions": [{"text": "q", "options": ["only"], "correct_index": 0}]}
    assert client.post(f"/api/courses/{course.id}/quizzes", json=bad, headers=ih).status_code == 422
    bad["questions"][0] = {"text": "q", "options": ["a", "b"], "correct_index": 5}
    assert client.post(f"/api/courses/{course.id}/quizzes", json=bad, headers=ih).status_code == 422
    bad["questions"][0] = {"text": "q", "options": list("abcdefg"), "correct_index": 0}
    assert client.post(f"/api/courses/{course.id}/quizzes", json=bad, headers=ih).status_code == 422


def test_us7_ac2_student_gets_instant_score(client, setup):
    course, ih, sh = setup
    qid = client.post(f"/api/courses/{course.id}/quizzes", json=QUIZ, headers=ih).json()["id"]
    r = client.post(f"/api/quizzes/{qid}/attempts", json={"answers": [1, 1]}, headers=sh)
    assert r.status_code == 201
    body = r.json()
    assert (body["score"], body["total"], body["percent"]) == (1, 2, 50)


def test_us7_ac3_attempt_history(client, setup):
    course, ih, sh = setup
    qid = client.post(f"/api/courses/{course.id}/quizzes", json=QUIZ, headers=ih).json()["id"]
    client.post(f"/api/quizzes/{qid}/attempts", json={"answers": [0, 0]}, headers=sh)
    client.post(f"/api/quizzes/{qid}/attempts", json={"answers": [1, 0]}, headers=sh)
    r = client.get(f"/api/quizzes/{qid}/attempts", headers=sh)
    assert r.status_code == 200
    assert [a["percent"] for a in r.json()] == [100, 50]


def test_us7_ac4_unenrolled_student_blocked(client, setup, make, login):
    course, ih, _ = setup
    qid = client.post(f"/api/courses/{course.id}/quizzes", json=QUIZ, headers=ih).json()["id"]
    make("o@x.com", "student")
    oh = login("o@x.com")
    assert client.get(f"/api/quizzes/{qid}", headers=oh).status_code == 403
    assert client.post(f"/api/quizzes/{qid}/attempts", json={"answers": [1, 0]}, headers=oh).status_code == 403
    assert client.post(f"/api/courses/{course.id}/quizzes", json=QUIZ, headers=oh).status_code == 403


def test_students_do_not_see_correct_answers(client, setup):
    course, ih, sh = setup
    qid = client.post(f"/api/courses/{course.id}/quizzes", json=QUIZ, headers=ih).json()["id"]
    r = client.get(f"/api/quizzes/{qid}", headers=sh)
    assert r.status_code == 200
    assert all("correct_index" not in q for q in r.json()["questions"])
    assert "correct_index" in client.get(f"/api/quizzes/{qid}", headers=ih).json()["questions"][0]


def test_list_quizzes(client, setup):
    course, ih, sh = setup
    client.post(f"/api/courses/{course.id}/quizzes", json=QUIZ, headers=ih)
    r = client.get(f"/api/courses/{course.id}/quizzes", headers=sh)
    assert r.status_code == 200 and len(r.json()) == 1


def test_update_and_delete(client, setup):
    course, ih, _ = setup
    qid = client.post(f"/api/courses/{course.id}/quizzes", json=QUIZ, headers=ih).json()["id"]
    upd = {"title": "New", "questions": [QUIZ["questions"][0]]}
    r = client.put(f"/api/quizzes/{qid}", json=upd, headers=ih)
    assert r.status_code == 200 and r.json()["title"] == "New" and len(r.json()["questions"]) == 1
    assert client.delete(f"/api/quizzes/{qid}", headers=ih).status_code == 204
    assert client.get(f"/api/quizzes/{qid}", headers=ih).status_code == 404
