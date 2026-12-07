import pytest

from app.models import Assignment, Submission
from app.routers import grading as grading_router


@pytest.fixture(autouse=True)
def _grading_routes(app):
    """Import the grading router directly; mount it only if main.py has not registered it yet."""
    paths = {getattr(r, "path", None) for r in app.routes}
    if "/api/submissions/{submission_id}/grade" not in paths:
        app.include_router(grading_router.router)
    yield


@pytest.fixture()
def setup(db, make_user, make_course):
    instructor = make_user("instr@example.com", "instructor")
    other = make_user("other@example.com", "instructor")
    student = make_user("stud@example.com", "student", name="Sam Student")
    course = make_course(instructor)
    assignment = Assignment(course_id=course.id, title="Essay")
    db.add(assignment)
    db.commit()
    sub = Submission(assignment_id=assignment.id, student_id=student.id, text="my answer")
    db.add(sub)
    db.commit()
    return {"instructor": instructor, "other": other, "student": student, "assignment": assignment, "sub": sub}


def test_us9_ac1_owner_grades_submission(client, auth, setup):
    r = client.patch(
        f"/api/submissions/{setup['sub'].id}/grade",
        json={"score": 85, "feedback": "Well done"},
        headers=auth(setup["instructor"]),
    )
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["score"] == 85 and body["feedback"] == "Well done" and body["graded_at"]


def test_us9_ac2_score_out_of_range_rejected(client, auth, setup):
    for bad in (-1, 101):
        r = client.patch(
            f"/api/submissions/{setup['sub'].id}/grade",
            json={"score": bad, "feedback": ""},
            headers=auth(setup["instructor"]),
        )
        assert r.status_code == 422


def test_us9_ac3_only_owner_can_grade_and_list(client, auth, setup):
    url = f"/api/submissions/{setup['sub'].id}/grade"
    payload = {"score": 50, "feedback": "x"}
    assert client.patch(url, json=payload, headers=auth(setup["other"])).status_code == 403
    assert client.patch(url, json=payload, headers=auth(setup["student"])).status_code == 403
    assert client.patch("/api/submissions/9999/grade", json=payload, headers=auth(setup["instructor"])).status_code == 404
    lst = f"/api/assignments/{setup['assignment'].id}/submissions"
    assert client.get(lst, headers=auth(setup["other"])).status_code == 403
    r = client.get(lst, headers=auth(setup["instructor"]))
    assert r.status_code == 200
    assert r.json()[0]["student_name"] == "Sam Student"
    assert r.json()[0]["text"] == "my answer"


def test_us9_ac4_student_sees_own_score_and_feedback(client, auth, setup, make_user):
    client.patch(
        f"/api/submissions/{setup['sub'].id}/grade",
        json={"score": 92, "feedback": "Great"},
        headers=auth(setup["instructor"]),
    )
    r = client.get(f"/api/submissions/{setup['sub'].id}", headers=auth(setup["student"]))
    assert r.status_code == 200
    assert r.json()["score"] == 92 and r.json()["feedback"] == "Great"
    stranger = make_user("stranger@example.com", "student")
    assert client.get(f"/api/submissions/{setup['sub'].id}", headers=auth(stranger)).status_code == 403
