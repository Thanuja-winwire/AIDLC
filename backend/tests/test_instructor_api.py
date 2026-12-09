import pytest
from fastapi import APIRouter, FastAPI
from fastapi.testclient import TestClient

from app.core.database import get_db
from app.core.errors import register_error_handlers
from app.instructor import router as instructor_router_module
from app.instructor import schemas as instructor_schemas  # noqa: F401
from app.instructor import service as instructor_service  # noqa: F401

BASE = "/api/instructor"


@pytest.fixture()
def client(db_session):
    """App that mounts the instructor router itself, so these tests load
    router.py, schemas.py and service.py whether or not main.py includes it."""
    app = FastAPI()
    register_error_handlers(app)
    api = APIRouter(prefix="/api")
    api.include_router(instructor_router_module.router)
    app.include_router(api)

    def _override():
        yield db_session

    app.dependency_overrides[get_db] = _override
    with TestClient(app) as c:
        yield c


def _create(client, headers, title="Python 101", description="Basics"):
    r = client.post(f"{BASE}/courses", json={"title": title, "description": description},
                    headers=headers)
    assert r.status_code == 201, r.text
    return r.json()


def _lesson(client, headers, course_id, title="Intro"):
    r = client.post(f"{BASE}/courses/{course_id}/lessons",
                    json={"title": title, "content": "text"}, headers=headers)
    assert r.status_code == 201, r.text
    return r.json()


def test_US8_AC1_create_edit_publish_delete_course(client, make_user, auth):
    h = auth(make_user("instructor"))
    course = _create(client, h)
    assert course["is_published"] is False

    r = client.put(f"{BASE}/courses/{course['id']}",
                   json={"title": "Python 102", "description": "More"}, headers=h)
    assert r.status_code == 200 and r.json()["title"] == "Python 102"

    # cannot publish an empty course
    assert client.post(f"{BASE}/courses/{course['id']}/publish", headers=h).status_code == 422
    _lesson(client, h, course["id"])
    r = client.post(f"{BASE}/courses/{course['id']}/publish", headers=h)
    assert r.status_code == 200 and r.json()["is_published"] is True

    listed = client.get(f"{BASE}/courses", headers=h).json()
    assert [c["id"] for c in listed] == [course["id"]]
    assert listed[0]["lesson_count"] == 1

    assert client.delete(f"{BASE}/courses/{course['id']}", headers=h).status_code == 204
    assert client.get(f"{BASE}/courses", headers=h).json() == []


def test_US8_AC1_blank_title_rejected(client, make_user, auth):
    h = auth(make_user("instructor"))
    r = client.post(f"{BASE}/courses", json={"title": "   "}, headers=h)
    assert r.status_code == 422


def test_US8_AC1_other_instructor_gets_403(client, make_user, auth):
    owner = auth(make_user("instructor"))
    other = auth(make_user("instructor"))
    course = _create(client, owner)
    cid = course["id"]
    assert client.get(f"{BASE}/courses/{cid}", headers=other).status_code == 403
    assert client.put(f"{BASE}/courses/{cid}", json={"title": "x"}, headers=other).status_code == 403
    assert client.post(f"{BASE}/courses/{cid}/publish", headers=other).status_code == 403
    assert client.delete(f"{BASE}/courses/{cid}", headers=other).status_code == 403
    assert client.post(f"{BASE}/courses/{cid}/lessons", json={"title": "x"},
                       headers=other).status_code == 403
    assert client.get(f"{BASE}/courses", headers=other).json() == []


def test_US8_AC1_learner_and_anonymous_blocked(client, make_user, auth):
    assert client.get(f"{BASE}/courses", headers=auth(make_user("learner"))).status_code == 403
    assert client.get(f"{BASE}/courses").status_code == 401


def test_US8_AC2_add_edit_delete_lessons(client, make_user, auth):
    h = auth(make_user("instructor"))
    cid = _create(client, h)["id"]
    a = _lesson(client, h, cid, "A")
    b = _lesson(client, h, cid, "B")
    assert (a["position"], b["position"]) == (0, 1)

    r = client.put(f"{BASE}/lessons/{a['id']}",
                   json={"title": "A2", "content": "new", "external_url": "https://e.com"},
                   headers=h)
    assert r.status_code == 200 and r.json()["external_url"] == "https://e.com"

    bad = client.put(f"{BASE}/lessons/{a['id']}",
                     json={"title": "A2", "external_url": "ftp://x"}, headers=h)
    assert bad.status_code == 422

    assert client.delete(f"{BASE}/lessons/{a['id']}", headers=h).status_code == 204
    detail = client.get(f"{BASE}/courses/{cid}", headers=h).json()
    assert [(item["id"], item["position"]) for item in detail["lessons"]] == [(b["id"], 0)]


def test_US8_AC2_reorder_lessons(client, make_user, auth):
    h = auth(make_user("instructor"))
    cid = _create(client, h)["id"]
    ids = [_lesson(client, h, cid, t)["id"] for t in "ABC"]
    new_order = [ids[2], ids[0], ids[1]]
    r = client.put(f"{BASE}/courses/{cid}/lessons/order", json={"lesson_ids": new_order},
                   headers=h)
    assert r.status_code == 200
    assert [item["id"] for item in r.json()["lessons"]] == new_order

    # incomplete list is rejected
    r = client.put(f"{BASE}/courses/{cid}/lessons/order", json={"lesson_ids": ids[:2]},
                   headers=h)
    assert r.status_code == 422


def test_US8_AC2_other_instructor_cannot_touch_lessons(client, make_user, auth):
    owner = auth(make_user("instructor"))
    other = auth(make_user("instructor"))
    cid = _create(client, owner)["id"]
    lid = _lesson(client, owner, cid)["id"]
    assert client.put(f"{BASE}/lessons/{lid}", json={"title": "x"}, headers=other).status_code == 403
    assert client.delete(f"{BASE}/lessons/{lid}", headers=other).status_code == 403
    assert client.put(f"{BASE}/courses/{cid}/lessons/order", json={"lesson_ids": [lid]},
                      headers=other).status_code == 403
    assert client.put(f"{BASE}/lessons/9999", json={"title": "x"}, headers=owner).status_code == 404
