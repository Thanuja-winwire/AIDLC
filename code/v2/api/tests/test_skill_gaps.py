"""US-13, US-14, US-15, US-18: skill gaps (BR-40 to BR-46)."""

import pytest
from sqlalchemy.orm import Session

from app.models import Level, Skill, TrainingProgram, UserSkill

ME = "/api/skill-gaps/me"


@pytest.fixture
def give_role(client, world, auth):
    def give(user_id: int, job_role_id: int | None) -> None:
        response = client.patch(
            f"/api/admin/employees/{user_id}",
            headers=auth(world.admin),
            json={"job_role_id": job_role_id},
        )
        assert response.status_code == 200

    return give


@pytest.fixture
def set_level(engine, world):
    def put(user_id: int, level: Level) -> None:
        with Session(engine) as session:
            session.add(UserSkill(user_id=user_id, skill_id=world.skill, level=level))
            session.commit()

    return put


def test_person_without_a_job_role_has_nothing_to_compare(client, world, auth):
    body = client.get(ME, headers=auth(world.employee)).json()

    assert body["state"] == "no_job_role"
    assert body["skills"] == []


def test_job_role_without_requirements_has_nothing_to_compare(client, world, auth, give_role):
    empty = client.post(
        "/api/admin/job-roles", headers=auth(world.admin), json={"name": "Intern"}
    ).json()["id"]
    give_role(world.employee, empty)

    assert client.get(ME, headers=auth(world.employee)).json()["state"] == "no_required_skills"


def test_missing_skill_is_a_gap_with_suggested_program(
    client, world, auth, give_role, job_role
):
    give_role(world.employee, job_role)

    body = client.get(ME, headers=auth(world.employee)).json()

    assert body["state"] == "compared"
    (item,) = body["skills"]
    assert item["met"] is False
    assert item["current_level"] is None
    assert item["required_level"] == "intermediate"
    assert item["programs"] == [
        {"id": world.program, "title": "Python Fundamentals", "assignment_status": None}
    ]


@pytest.mark.parametrize(
    ("level", "met"),
    [
        (Level.BEGINNER, False),
        (Level.INTERMEDIATE, True),
        (Level.EXPERT, True),
    ],
)
def test_level_is_compared_by_order_not_by_text(
    client, world, auth, give_role, job_role, set_level, level, met
):
    give_role(world.employee, job_role)
    set_level(world.employee, level)

    (item,) = client.get(ME, headers=auth(world.employee)).json()["skills"]

    assert item["met"] is met
    assert item["current_level"] == level.value
    assert (item["programs"] == []) is met


def test_suggestions_show_assignment_status_and_skip_inactive_programs(
    client, engine, world, auth, give_role, job_role
):
    give_role(world.employee, job_role)
    client.post(
        f"/api/team/{world.employee}/assignments",
        headers=auth(world.manager),
        json={"program_id": world.program},
    )
    with Session(engine) as session:
        session.add(
            TrainingProgram(
                title="Retired Python",
                is_active=False,
                skills=[session.get(Skill, world.skill)],
            )
        )
        session.commit()

    (item,) = client.get(ME, headers=auth(world.employee)).json()["skills"]

    assert [(p["title"], p["assignment_status"]) for p in item["programs"]] == [
        ("Python Fundamentals", "not_started")
    ]


def test_inactive_assigned_program_is_not_suggested(
    client, world, auth, give_role, job_role
):
    give_role(world.employee, job_role)
    client.post(
        f"/api/team/{world.employee}/assignments",
        headers=auth(world.manager),
        json={"program_id": world.program},
    )
    client.patch(
        f"/api/admin/programs/{world.program}",
        headers=auth(world.admin),
        json={"is_active": False},
    )

    (item,) = client.get(ME, headers=auth(world.employee)).json()["skills"]

    assert item["programs"] == []


def test_results_follow_current_data_every_time(
    client, world, auth, give_role, job_role, set_level
):
    give_role(world.employee, job_role)
    before = client.get(ME, headers=auth(world.employee)).json()["skills"][0]["met"]
    set_level(world.employee, Level.EXPERT)
    after = client.get(ME, headers=auth(world.employee)).json()["skills"][0]["met"]

    assert (before, after) == (False, True)


def test_team_overview_counts_only_compared_active_reports(
    client, world, auth, give_role, job_role, set_level
):
    give_role(world.employee, job_role)
    set_level(world.employee, Level.EXPERT)

    body = client.get("/api/skill-gaps/team", headers=auth(world.manager)).json()

    assert body["summary"] == {"people_compared": 1, "meeting_all": 1, "common_gaps": []}
    assert [row["user_id"] for row in body["people"]] == [world.employee]


def test_team_overview_lists_people_who_cannot_be_compared(client, world, auth):
    body = client.get("/api/skill-gaps/team", headers=auth(world.manager)).json()

    assert body["summary"]["people_compared"] == 0
    assert body["people"][0]["state"] == "no_job_role"
    assert body["people"][0]["required_count"] == 0


def test_manager_sees_only_own_team_member_reports(client, world, auth, give_role, job_role):
    give_role(world.employee, job_role)

    own = client.get(f"/api/skill-gaps/team/{world.employee}", headers=auth(world.manager))
    other = client.get(f"/api/skill-gaps/team/{world.outsider}", headers=auth(world.manager))
    unknown = client.get("/api/skill-gaps/team/999", headers=auth(world.manager))

    assert own.status_code == 200
    assert own.json()["skills"][0]["skill_name"] == "Python"
    assert other.status_code == unknown.status_code == 403
    assert other.json()["code"] == "not_in_team"


def test_organisation_overview_ranks_common_gaps_and_covers_all_active_users(
    client, world, auth, give_role, job_role
):
    give_role(world.employee, job_role)
    give_role(world.outsider, job_role)
    give_role(world.manager, job_role)
    client.patch(
        f"/api/admin/employees/{world.outsider}",
        headers=auth(world.admin),
        json={"is_active": False},
    )

    body = client.get("/api/skill-gaps/organisation", headers=auth(world.admin)).json()

    assert len(body["people"]) == 4  # the inactive user is left out
    assert body["summary"]["people_compared"] == 2
    assert body["summary"]["meeting_all"] == 0
    assert body["summary"]["common_gaps"] == [
        {"skill_id": world.skill, "skill_name": "Python", "people_short": 2}
    ]


def test_administrator_can_open_any_active_user_but_not_inactive_or_unknown(
    client, world, auth
):
    admin = auth(world.admin)
    client.patch(
        f"/api/admin/employees/{world.outsider}", headers=admin, json={"is_active": False}
    )

    ok = client.get(f"/api/skill-gaps/organisation/{world.employee}", headers=admin)
    inactive = client.get(f"/api/skill-gaps/organisation/{world.outsider}", headers=admin)
    unknown = client.get("/api/skill-gaps/organisation/999", headers=admin)

    assert ok.status_code == 200
    assert inactive.status_code == unknown.status_code == 404


@pytest.mark.parametrize(
    ("path", "allowed_user"),
    [
        ("/api/skill-gaps/team", "manager"),
        ("/api/skill-gaps/organisation", "admin"),
    ],
)
def test_overviews_are_restricted_by_access_role(client, world, auth, path, allowed_user):
    allowed = getattr(world, allowed_user)
    others = {world.admin, world.manager, world.employee} - {allowed}

    assert client.get(path, headers=auth(allowed)).status_code == 200
    for user in others:
        assert client.get(path, headers=auth(user)).status_code == 403
    assert client.get(path).status_code == 401
    assert client.get(ME).status_code == 401
