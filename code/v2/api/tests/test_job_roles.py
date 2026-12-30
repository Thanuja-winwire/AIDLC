"""US-16: job roles and their required skills (BR-16, BR-35 to BR-37)."""

import pytest

URL = "/api/admin/job-roles"


@pytest.fixture
def admin(world, auth):
    return auth(world.admin)


def test_create_job_role_with_required_skills(client, world, admin):
    response = client.post(
        URL,
        headers=admin,
        json={
            "name": "  Analyst ",
            "skills": [{"skill_id": world.skill, "minimum_level": "advanced"}],
        },
    )

    assert response.status_code == 201
    body = response.json()
    assert body["name"] == "Analyst"
    assert body["has_users"] is False
    assert body["skills"] == [
        {"skill_id": world.skill, "skill_name": "Python", "minimum_level": "advanced"}
    ]
    assert client.get(URL, headers=admin).json()[0]["name"] == "Analyst"


def test_job_role_may_have_no_required_skills(client, admin):
    response = client.post(URL, headers=admin, json={"name": "Intern"})

    assert response.status_code == 201
    assert response.json()["skills"] == []


@pytest.mark.parametrize(
    ("body", "status", "code"),
    [
        ({"name": "  "}, 422, "invalid_input"),
        ({"name": "DEVELOPER"}, 409, "duplicate_name"),
        ({"name": "X", "skills": [{"skill_id": 999, "minimum_level": "beginner"}]}, 422, "unknown_skill"),
        ({"name": "X", "skills": [{"skill_id": 1, "minimum_level": "godlike"}]}, 422, "invalid_input"),
        (
            {
                "name": "X",
                "skills": [
                    {"skill_id": 1, "minimum_level": "beginner"},
                    {"skill_id": 1, "minimum_level": "expert"},
                ],
            },
            422,
            "invalid_input",
        ),
    ],
)
def test_create_rejects_invalid_data(client, job_role, admin, body, status, code):
    response = client.post(URL, headers=admin, json=body)

    assert response.status_code == status
    assert response.json()["code"] == code


def test_update_replaces_the_required_skills_and_can_recase_the_name(
    client, world, job_role, admin
):
    response = client.patch(
        f"{URL}/{job_role}",
        headers=admin,
        json={
            "name": "DEVELOPER",
            "skills": [{"skill_id": world.skill, "minimum_level": "expert"}],
        },
    )

    assert response.status_code == 200
    body = response.json()
    assert body["name"] == "DEVELOPER"
    assert [item["minimum_level"] for item in body["skills"]] == ["expert"]


def test_update_with_an_empty_list_removes_all_requirements(client, job_role, admin):
    response = client.patch(f"{URL}/{job_role}", headers=admin, json={"skills": []})

    assert response.json()["skills"] == []


def test_rejected_update_changes_nothing(client, job_role, admin):
    response = client.patch(
        f"{URL}/{job_role}",
        headers=admin,
        json={"name": "Renamed", "skills": [{"skill_id": 999, "minimum_level": "beginner"}]},
    )

    assert response.json()["code"] == "unknown_skill"
    assert client.get(URL, headers=admin).json()[0]["name"] == "Developer"


def test_null_is_rejected(client, job_role, admin):
    response = client.patch(f"{URL}/{job_role}", headers=admin, json={"name": None})

    assert response.status_code == 422


def test_unused_job_role_can_be_deleted(client, job_role, admin):
    response = client.delete(f"{URL}/{job_role}", headers=admin)

    assert response.status_code == 204
    assert client.get(URL, headers=admin).json() == []


def test_job_role_held_by_anyone_cannot_be_deleted_even_if_deactivated(
    client, world, job_role, admin
):
    base = f"/api/admin/employees/{world.employee}"
    client.patch(base, headers=admin, json={"job_role_id": job_role})
    client.patch(base, headers=admin, json={"is_active": False})

    response = client.delete(f"{URL}/{job_role}", headers=admin)

    assert response.status_code == 409
    assert response.json()["code"] == "in_use"
    assert client.get(URL, headers=admin).json()[0]["has_users"] is True


def test_unknown_job_role_is_not_found(client, admin):
    assert client.delete(f"{URL}/999", headers=admin).status_code == 404
    assert client.patch(f"{URL}/999", headers=admin, json={"name": "X"}).status_code == 404


def test_only_administrators_manage_job_roles(client, world, auth):
    for user in (world.manager, world.employee):
        assert client.get(URL, headers=auth(user)).status_code == 403
        assert client.post(URL, headers=auth(user), json={"name": "X"}).status_code == 403
    assert client.get(URL).status_code == 401
