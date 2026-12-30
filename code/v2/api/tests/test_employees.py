"""US-10: employee management (BR-08 to BR-15)."""

import pytest

URL = "/api/admin/employees"


def new_employee(**overrides) -> dict:
    return {
        "full_name": "New Person",
        "email": "new.person@skilltrack.example",
        "password": "LongEnough1",
        "role": "employee",
        **overrides,
    }


def test_create_employee_who_can_then_sign_in(client, world, auth):
    response = client.post(
        URL,
        headers=auth(world.admin),
        json=new_employee(department_id=world.department, manager_id=world.manager),
    )

    assert response.status_code == 201
    body = response.json()
    assert body["department_name"] == "Engineering"
    assert body["manager_name"] == "Manager"
    assert "password" not in body
    login = client.post(
        "/api/auth/login",
        json={"email": "new.person@skilltrack.example", "password": "LongEnough1"},
    )
    assert login.status_code == 200


@pytest.mark.parametrize(
    ("overrides", "status", "code"),
    [
        ({"email": "EMPLOYEE@skilltrack.example"}, 409, "duplicate_email"),
        ({"email": "not-an-email"}, 422, "invalid_input"),
        ({"password": "short"}, 422, "invalid_input"),
        ({"password": "é" * 37}, 422, "invalid_input"),
        ({"full_name": "   "}, 422, "invalid_input"),
        ({"department_id": 999}, 422, "unknown_department"),
        ({"manager_id": 999}, 422, "invalid_manager"),
    ],
)
def test_create_rejects_invalid_data(client, world, auth, overrides, status, code):
    response = client.post(URL, headers=auth(world.admin), json=new_employee(**overrides))

    assert response.status_code == status
    assert response.json()["code"] == code


def test_manager_must_hold_the_manager_role(client, world, auth):
    response = client.patch(
        f"{URL}/{world.outsider}",
        headers=auth(world.admin),
        json={"manager_id": world.employee},
    )

    assert response.json()["code"] == "invalid_manager"


@pytest.mark.parametrize(
    "change", [{"is_active": False}, {"role": "employee"}, {"role": "admin"}]
)
def test_manager_with_reports_cannot_be_deactivated_or_change_role(
    client, world, auth, change
):
    response = client.patch(
        f"{URL}/{world.manager}", headers=auth(world.admin), json=change
    )

    assert response.status_code == 409
    assert response.json()["code"] == "has_direct_reports"


def test_manager_can_change_role_once_reports_are_unassigned(client, world, auth):
    headers = auth(world.admin)
    cleared = client.patch(
        f"{URL}/{world.employee}", headers=headers, json={"manager_id": None}
    )
    changed = client.patch(
        f"{URL}/{world.manager}", headers=headers, json={"role": "employee"}
    )

    assert cleared.json()["manager_id"] is None
    assert changed.json()["role"] == "employee"


@pytest.mark.parametrize(
    ("change", "code"),
    [
        ({"role": "employee"}, "cannot_change_own_role"),
        ({"is_active": False}, "cannot_deactivate_self"),
    ],
)
def test_administrator_cannot_lock_themself_out(client, world, auth, change, code):
    response = client.patch(f"{URL}/{world.admin}", headers=auth(world.admin), json=change)

    assert response.status_code == 409
    assert response.json()["code"] == code


def test_resending_own_current_role_is_not_a_change(client, world, auth):
    response = client.patch(
        f"{URL}/{world.admin}",
        headers=auth(world.admin),
        json={"full_name": "Ada Admin", "role": "admin", "is_active": True},
    )

    assert response.status_code == 200
    assert response.json()["full_name"] == "Ada Admin"


def test_null_is_rejected_for_required_fields(client, world, auth):
    response = client.patch(
        f"{URL}/{world.employee}", headers=auth(world.admin), json={"full_name": None}
    )

    assert response.status_code == 422


def test_unknown_employee_is_not_found(client, world, auth):
    response = client.get(f"{URL}/999", headers=auth(world.admin))

    assert response.status_code == 404
    assert response.json()["code"] == "not_found"
