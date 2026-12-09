import pytest

from app.core.security import create_access_token
from app.models import Assessment, Course, Lesson, Question


@pytest.fixture()
def catalog(db_session):
    py = Course(title="Python Basics", description="Learn variables and loops", status="published")
    py.lessons = [Lesson(title="Intro", position=1), Lesson(title="Loops", position=2)]
    py.assessment = Assessment(title="Python Quiz", pass_mark=80)
    py.assessment.questions = [Question(text="2+2?", options=["3", "4"], correct_index=1)]
    sql = Course(title="SQL Fundamentals", description="Query databases", status="published")
    draft = Course(title="Secret Draft Course", description="python hidden", status="draft")
    db_session.add_all([py, sql, draft])
    db_session.commit()
    return {"py": py, "sql": sql, "draft": draft}


def test_us3_ac1_lists_only_published_courses(client, auth_headers, catalog):
    res = client.get("/api/courses", headers=auth_headers)
    assert res.status_code == 200
    titles = [c["title"] for c in res.json()]
    assert titles == ["Python Basics", "SQL Fundamentals"]
    assert res.json()[0]["lesson_count"] == 2


def test_us3_ac1_search_filters_by_title_and_description(client, auth_headers, catalog):
    by_title = client.get("/api/courses", params={"q": "sql"}, headers=auth_headers).json()
    assert [c["title"] for c in by_title] == ["SQL Fundamentals"]
    by_desc = client.get("/api/courses", params={"q": "LOOPS"}, headers=auth_headers).json()
    assert [c["title"] for c in by_desc] == ["Python Basics"]
    # draft course matches "python" in its description but must stay hidden
    py = client.get("/api/courses", params={"q": "python"}, headers=auth_headers).json()
    assert [c["title"] for c in py] == ["Python Basics"]


def test_us3_ac1_search_without_matches_returns_empty_list(client, auth_headers, catalog):
    res = client.get("/api/courses", params={"q": "zzz-nothing"}, headers=auth_headers)
    assert res.status_code == 200
    assert res.json() == []


def test_us3_ac2_detail_has_description_lessons_and_assessment(client, auth_headers, catalog):
    res = client.get(f"/api/courses/{catalog['py'].id}", headers=auth_headers)
    assert res.status_code == 200
    body = res.json()
    assert body["title"] == "Python Basics"
    assert body["description"] == "Learn variables and loops"
    assert [lesson["title"] for lesson in body["lessons"]] == ["Intro", "Loops"]
    assert body["assessment"] == {"title": "Python Quiz", "pass_mark": 80, "question_count": 1}


def test_us3_ac2_detail_without_assessment_has_null_assessment(client, auth_headers, catalog):
    body = client.get(f"/api/courses/{catalog['sql'].id}", headers=auth_headers).json()
    assert body["assessment"] is None
    assert body["lessons"] == []


def test_us3_ac2_detail_of_draft_or_missing_course_is_404(client, auth_headers, catalog):
    draft = client.get(f"/api/courses/{catalog['draft'].id}", headers=auth_headers)
    assert draft.status_code == 404
    assert draft.json()["code"] == "not_found"
    assert client.get("/api/courses/9999", headers=auth_headers).status_code == 404


def test_us3_ac1_catalog_requires_a_token(client, catalog):
    res = client.get("/api/courses")
    assert res.status_code == 401
    assert res.json()["code"] == "unauthorized"


def test_us3_ac1_catalog_rejects_invalid_token(client, catalog):
    res = client.get("/api/courses", headers={"Authorization": "Bearer not-a-jwt"})
    assert res.status_code == 401


def test_us3_ac1_catalog_rejects_token_of_deleted_user(client, catalog):
    token = create_access_token(12345, "learner")
    res = client.get("/api/courses", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 401
