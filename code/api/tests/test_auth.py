"""US-01: sign-in and access checks (BR-01 to BR-04)."""

import pytest
from sqlalchemy.orm import Session

from app.models import Role, User
from tests.conftest import PASSWORD


def sign_in(client, email: str, password: str = PASSWORD):
    return client.post("/api/auth/login", json={"email": email, "password": password})


def test_health_is_public(client):
    assert client.get("/api/health").json() == {"status": "ok"}


def test_sign_in_ignores_email_case_and_returns_a_working_token(client, world):
    response = sign_in(client, "  Employee@SkillTrack.example ")

    assert response.status_code == 200
    body = response.json()
    assert body["token_type"] == "bearer"
    assert body["user"]["id"] == world.employee
    assert body["user"]["manager_name"] == "Manager"
    assert "password_hash" not in body["user"]
    me = client.get(
        "/api/auth/me", headers={"Authorization": f"Bearer {body['access_token']}"}
    )
    assert me.json()["email"] == "employee@skilltrack.example"


def test_every_sign_in_failure_looks_the_same(client, world, db: Session):
    wrong_password = sign_in(client, "employee@skilltrack.example", "nope-nope")
    unknown_email = sign_in(client, "nobody@skilltrack.example")
    db.get(User, world.employee).is_active = False
    db.commit()
    inactive = sign_in(client, "employee@skilltrack.example")

    for response in (wrong_password, unknown_email, inactive):
        assert response.status_code == 401
        assert response.json() == wrong_password.json()
    assert wrong_password.json()["code"] == "invalid_credentials"


@pytest.mark.parametrize("headers", [{}, {"Authorization": "Bearer not-a-token"}])
def test_protected_routes_need_a_valid_token(client, headers):
    response = client.get("/api/skills", headers=headers)

    assert response.status_code == 401
    assert response.json()["code"] == "not_authenticated"


def test_deactivation_applies_to_the_next_request(client, world, auth, db: Session):
    headers = auth(world.employee)
    assert client.get("/api/auth/me", headers=headers).status_code == 200

    db.get(User, world.employee).is_active = False
    db.commit()

    assert client.get("/api/auth/me", headers=headers).status_code == 401


def test_role_change_applies_to_the_next_request(client, world, auth, db: Session):
    headers = auth(world.employee)
    assert client.get("/api/admin/employees", headers=headers).status_code == 403

    db.get(User, world.employee).role = Role.ADMIN
    db.commit()

    assert client.get("/api/admin/employees", headers=headers).status_code == 200


@pytest.mark.parametrize(
    ("who", "path"),
    [
        ("employee", "/api/team"),
        ("admin", "/api/team"),
        ("employee", "/api/admin/departments"),
        ("manager", "/api/admin/departments"),
    ],
)
def test_wrong_role_is_forbidden(client, world, auth, who, path):
    response = client.get(path, headers=auth(getattr(world, who)))

    assert response.status_code == 403
    assert response.json()["code"] == "forbidden"
