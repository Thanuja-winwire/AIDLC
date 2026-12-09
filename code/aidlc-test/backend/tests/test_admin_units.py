import pytest
from pydantic import ValidationError

from app.admin import router as admin_router
from app.admin import schemas, service


def test_US11_AC1_schemas_validate_user_input():
    u = schemas.UserCreate(email="a@example.com", full_name="A B", role="learner", password="Password1!")
    assert u.full_name == "A B"
    with pytest.raises(ValidationError):
        schemas.UserCreate(email="not-an-email", full_name="A", role="learner", password="Password1!")


def test_US11_AC1_service_search_users_directly(db_session, users):
    assert len(service.search_users(db_session, None)) == 3
    found = service.search_users(db_session, "admin")
    assert [u.email for u in found] == [users["admin"].email]


def test_US11_AC2_service_list_courses_directly(db_session, users):
    assert service.list_courses(db_session) == []


def test_US11_AC3_service_totals_directly(db_session, users):
    t = service.totals(db_session)
    data = t if isinstance(t, dict) else t.model_dump()
    assert data["users"] == 3 and data["courses"] == 0
    assert data["enrollments"] == 0 and data["certificates"] == 0


def test_US11_AC1_AC2_AC3_router_registers_admin_paths():
    paths = {r.path for r in admin_router.router.routes}
    assert {
        "/admin/totals",
        "/admin/users",
        "/admin/users/{user_id}",
        "/admin/courses",
        "/admin/courses/{course_id}",
    } <= paths
