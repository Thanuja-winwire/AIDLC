"""US-02 to US-05: own skills, catalog, training and progress."""

import pytest


@pytest.fixture
def me(world, auth):
    return auth(world.employee)


@pytest.fixture
def assignment_id(client, world, auth) -> int:
    response = client.post(
        f"/api/team/{world.employee}/assignments",
        headers=auth(world.manager),
        json={"program_id": world.program},
    )
    return response.json()["id"]


def test_add_change_and_remove_a_skill(client, world, me):
    added = client.post(
        "/api/me/skills", headers=me, json={"skill_id": world.skill, "level": "beginner"}
    )
    changed = client.patch(
        f"/api/me/skills/{world.skill}", headers=me, json={"level": "expert"}
    )

    assert added.status_code == 201
    assert added.json() == {
        "skill_id": world.skill,
        "skill_name": "Python",
        "level": "beginner",
    }
    assert changed.json()["level"] == "expert"
    assert client.delete(f"/api/me/skills/{world.skill}", headers=me).status_code == 204
    assert client.get("/api/me/skills", headers=me).json() == []


def test_skill_profile_rules(client, world, me):
    body = {"skill_id": world.skill, "level": "beginner"}
    client.post("/api/me/skills", headers=me, json=body)

    duplicate = client.post("/api/me/skills", headers=me, json=body)
    unknown = client.post(
        "/api/me/skills", headers=me, json={"skill_id": 999, "level": "beginner"}
    )
    bad_level = client.patch(
        f"/api/me/skills/{world.skill}", headers=me, json={"level": "wizard"}
    )
    missing = client.delete("/api/me/skills/999", headers=me)

    assert duplicate.json()["code"] == "duplicate_skill"
    assert unknown.json()["code"] == "unknown_skill"
    assert bad_level.json()["code"] == "invalid_input"
    assert missing.status_code == 404


def test_catalog_lists_active_programs_with_skills(client, me):
    programs = client.get("/api/programs", headers=me).json()

    assert [program["title"] for program in programs] == ["Python Fundamentals"]
    assert programs[0]["skills"][0]["name"] == "Python"


def test_status_moves_freely_and_keeps_its_time_when_unchanged(
    client, me, assignment_id
):
    url = f"/api/me/assignments/{assignment_id}"

    completed = client.patch(url, headers=me, json={"status": "completed"}).json()
    repeated = client.patch(url, headers=me, json={"status": "completed"}).json()
    reopened = client.patch(url, headers=me, json={"status": "not_started"}).json()

    assert completed["status"] == "completed"
    assert repeated["updated_at"] == completed["updated_at"]
    assert reopened["status"] == "not_started"
    # Completing a program does not add skills to the profile (BR-32).
    assert client.get("/api/me/skills", headers=me).json() == []


def test_inactive_program_can_still_be_completed(
    client, world, auth, me, assignment_id
):
    client.patch(
        f"/api/admin/programs/{world.program}",
        headers=auth(world.admin),
        json={"is_active": False},
    )

    response = client.patch(
        f"/api/me/assignments/{assignment_id}", headers=me, json={"status": "completed"}
    )

    assert response.status_code == 200


def test_another_users_assignment_is_not_found(client, world, auth, assignment_id):
    response = client.patch(
        f"/api/me/assignments/{assignment_id}",
        headers=auth(world.manager),
        json={"status": "completed"},
    )

    assert response.status_code == 404


def test_progress_counts_by_status(client, me, assignment_id):
    client.patch(
        f"/api/me/assignments/{assignment_id}",
        headers=me,
        json={"status": "in_progress"},
    )

    assert client.get("/api/me/progress", headers=me).json() == {
        "total": 1,
        "not_started": 0,
        "in_progress": 1,
        "completed": 0,
    }


def test_progress_is_all_zero_without_training(client, me):
    summary = client.get("/api/me/progress", headers=me).json()

    assert summary == {"total": 0, "not_started": 0, "in_progress": 0, "completed": 0}
