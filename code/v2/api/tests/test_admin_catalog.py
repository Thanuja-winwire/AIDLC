"""US-09, US-11, US-12: departments, skills and programs (BR-16 to BR-21)."""

import pytest


@pytest.fixture
def admin(world, auth):
    return auth(world.admin)


@pytest.mark.parametrize(
    ("url", "key", "existing"),
    [
        ("/api/admin/departments", "name", "Engineering"),
        ("/api/admin/skills", "name", "Python"),
        ("/api/admin/programs", "title", "Python Fundamentals"),
    ],
)
def test_names_are_unique_ignoring_case_and_not_blank(client, admin, url, key, existing):
    duplicate = client.post(url, headers=admin, json={key: f"  {existing.upper()} "})
    blank = client.post(url, headers=admin, json={key: "   "})

    assert duplicate.status_code == 409
    assert duplicate.json()["code"] == "duplicate_name"
    assert blank.status_code == 422


def test_department_can_be_recased_and_deleted_when_unused(client, world, admin):
    url = f"/api/admin/departments/{world.department}"

    renamed = client.patch(url, headers=admin, json={"name": "ENGINEERING"})
    deleted = client.delete(url, headers=admin)

    assert renamed.json()["name"] == "ENGINEERING"
    assert deleted.status_code == 204
    assert client.get("/api/admin/departments", headers=admin).json() == []


def test_department_with_an_employee_cannot_be_deleted(client, world, admin):
    client.patch(
        f"/api/admin/employees/{world.employee}",
        headers=admin,
        json={"department_id": world.department},
    )

    response = client.delete(f"/api/admin/departments/{world.department}", headers=admin)

    assert response.status_code == 409
    assert response.json()["code"] == "in_use"


def test_skill_used_by_a_program_cannot_be_deleted(client, world, admin):
    response = client.delete(f"/api/admin/skills/{world.skill}", headers=admin)

    assert response.json()["code"] == "in_use"


def test_skill_required_by_a_job_role_cannot_be_deleted(client, admin):
    skill = client.post("/api/admin/skills", headers=admin, json={"name": "SQL"}).json()["id"]
    client.post(
        "/api/admin/job-roles",
        headers=admin,
        json={"name": "DBA", "skills": [{"skill_id": skill, "minimum_level": "advanced"}]},
    )

    blocked = client.delete(f"/api/admin/skills/{skill}", headers=admin)

    assert blocked.status_code == 409
    assert blocked.json()["code"] == "in_use"
    role = client.get("/api/admin/job-roles", headers=admin).json()[0]
    assert [item["skill_name"] for item in role["skills"]] == ["SQL"]


def test_unused_skill_can_be_deleted(client, admin):
    skill = client.post("/api/admin/skills", headers=admin, json={"name": "SQL"}).json()["id"]

    assert client.delete(f"/api/admin/skills/{skill}", headers=admin).status_code == 204


def test_create_program_stores_repeated_skills_once(client, world, admin):
    response = client.post(
        "/api/admin/programs",
        headers=admin,
        json={"title": "Advanced Python", "skill_ids": [world.skill, world.skill]},
    )

    assert response.status_code == 201
    assert [skill["name"] for skill in response.json()["skills"]] == ["Python"]
    assert response.json()["has_assignments"] is False


def test_unknown_linked_skill_is_rejected_and_changes_nothing(client, world, admin):
    response = client.patch(
        f"/api/admin/programs/{world.program}",
        headers=admin,
        json={"title": "Renamed", "skill_ids": [999]},
    )

    assert response.json()["code"] == "unknown_skill"
    programs = client.get("/api/admin/programs", headers=admin).json()
    assert programs[0]["title"] == "Python Fundamentals"


def test_unassigned_program_can_be_deleted(client, world, admin):
    response = client.delete(f"/api/admin/programs/{world.program}", headers=admin)

    assert response.status_code == 204
    assert client.get("/api/admin/programs", headers=admin).json() == []


def test_assigned_program_can_only_be_made_inactive(client, world, auth, admin):
    client.post(
        f"/api/team/{world.employee}/assignments",
        headers=auth(world.manager),
        json={"program_id": world.program},
    )
    url = f"/api/admin/programs/{world.program}"

    deleted = client.delete(url, headers=admin)
    retired = client.patch(url, headers=admin, json={"is_active": False})

    assert deleted.json()["code"] == "in_use"
    assert retired.json()["is_active"] is False
    assert retired.json()["has_assignments"] is True
    assert client.get("/api/programs", headers=admin).json() == []
    assert len(client.get("/api/admin/programs", headers=admin).json()) == 1
