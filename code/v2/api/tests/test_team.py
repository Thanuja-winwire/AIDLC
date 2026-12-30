"""US-06 to US-08: team view, assignment and review (BR-06, BR-26 to BR-29)."""

import pytest


@pytest.fixture
def manager(world, auth):
    return auth(world.manager)


def assign(client, headers, employee_id: int, program_id: int):
    return client.post(
        f"/api/team/{employee_id}/assignments",
        headers=headers,
        json={"program_id": program_id},
    )


def test_team_lists_only_active_direct_reports(client, world, auth, manager):
    team = client.get("/api/team", headers=manager).json()
    assert [member["id"] for member in team] == [world.employee]

    client.patch(
        f"/api/admin/employees/{world.employee}",
        headers=auth(world.admin),
        json={"is_active": False},
    )

    assert client.get("/api/team", headers=manager).json() == []


def test_assign_and_review_a_team_member(client, world, auth, manager):
    client.post(
        "/api/me/skills",
        headers=auth(world.employee),
        json={"skill_id": world.skill, "level": "intermediate"},
    )

    created = assign(client, manager, world.employee, world.program)
    overview = client.get(f"/api/team/{world.employee}", headers=manager).json()

    assert created.status_code == 201
    assert created.json()["status"] == "not_started"
    assert created.json()["assigned_by_name"] == "Manager"
    assert created.json()["program"]["has_assignments"] is True
    assert overview["employee"]["id"] == world.employee
    assert overview["skills"][0]["level"] == "intermediate"
    assert overview["assignments"][0]["id"] == created.json()["id"]
    assert overview["summary"]["total"] == 1


@pytest.mark.parametrize("target", ["outsider", "manager", "unknown"])
def test_people_outside_the_team_get_the_same_response(client, world, manager, target):
    employee_id = 999 if target == "unknown" else getattr(world, target)

    viewed = client.get(f"/api/team/{employee_id}", headers=manager)
    assigned = assign(client, manager, employee_id, world.program)

    for response in (viewed, assigned):
        assert response.status_code == 403
        assert response.json()["code"] == "not_in_team"


def test_program_is_assigned_only_once(client, world, manager):
    assign(client, manager, world.employee, world.program)

    response = assign(client, manager, world.employee, world.program)

    assert response.status_code == 409
    assert response.json()["code"] == "already_assigned"


def test_unknown_or_inactive_program_cannot_be_assigned(client, world, auth, manager):
    unknown = assign(client, manager, world.employee, 999)
    client.patch(
        f"/api/admin/programs/{world.program}",
        headers=auth(world.admin),
        json={"is_active": False},
    )
    inactive = assign(client, manager, world.employee, world.program)

    assert unknown.status_code == 404
    assert inactive.json()["code"] == "program_inactive"


def test_assignments_follow_the_employee_to_a_new_manager(client, world, auth, manager):
    assign(client, manager, world.employee, world.program)
    client.patch(
        f"/api/admin/employees/{world.employee}",
        headers=auth(world.admin),
        json={"manager_id": world.other_manager},
    )

    old = client.get(f"/api/team/{world.employee}", headers=manager)
    new = client.get(f"/api/team/{world.employee}", headers=auth(world.other_manager))

    assert old.status_code == 403
    assert new.json()["assignments"][0]["assigned_by_name"] == "Manager"
