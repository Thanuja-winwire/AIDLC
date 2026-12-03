from tests.conftest import auth, make_user


def test_us10_ac1_staff_assigns_active_partner(client, world):
    """US10-AC1: staff assigns a pickup/delivery task to an active partner."""
    t = world["task"]
    r = client.post(
        f"/api/tasks/{t.id}/assign",
        json={"partner_id": world["p1"].id},
        headers=auth(world["staff"]),
    )
    assert r.status_code == 200
    assert r.json()["partner_id"] == world["p1"].id
    assert r.json()["status"] == "assigned"


def test_us10_ac1_partner_sees_only_own_tasks(client, world):
    """US10-AC1: the assigned partner's list shows the task; others do not."""
    t = world["task"]
    client.post(
        f"/api/tasks/{t.id}/assign",
        json={"partner_id": world["p1"].id},
        headers=auth(world["staff"]),
    )
    mine = client.get("/api/tasks", headers=auth(world["p1"])).json()
    other = client.get("/api/tasks", headers=auth(world["p2"])).json()
    assert [x["id"] for x in mine] == [t.id]
    assert other == []


def test_us10_ac2_reassignment_replaces_partner(client, world):
    """US10-AC2: reassigning moves the task to the new partner only."""
    t = world["task"]
    for p in ("p1", "p2"):
        r = client.post(
            f"/api/tasks/{t.id}/assign",
            json={"partner_id": world[p].id},
            headers=auth(world["staff"]),
        )
        assert r.status_code == 200
    assert client.get("/api/tasks", headers=auth(world["p1"])).json() == []
    assert len(client.get("/api/tasks", headers=auth(world["p2"])).json()) == 1


def test_us10_ac3_inactive_partner_rejected(client, db, world):
    """US10-AC3: an inactive partner cannot be assigned."""
    inactive = make_user(db, "off@x.com", "delivery_partner", active=False)
    r = client.post(
        f"/api/tasks/{world['task'].id}/assign",
        json={"partner_id": inactive.id},
        headers=auth(world["staff"]),
    )
    assert r.status_code == 400


def test_us10_ac3_non_partner_rejected(client, world):
    """US10-AC3: a user without the delivery_partner role is rejected."""
    r = client.post(
        f"/api/tasks/{world['task'].id}/assign",
        json={"partner_id": world["customer"].id},
        headers=auth(world["staff"]),
    )
    assert r.status_code == 400


def test_assign_requires_staff_role(client, world):
    r = client.post(
        f"/api/tasks/{world['task'].id}/assign",
        json={"partner_id": world["p1"].id},
        headers=auth(world["customer"]),
    )
    assert r.status_code == 403
    r = client.post(f"/api/tasks/{world['task'].id}/assign", json={"partner_id": 1})
    assert r.status_code == 401


def test_assign_unknown_task_404(client, world):
    r = client.post(
        "/api/tasks/9999/assign",
        json={"partner_id": world["p1"].id},
        headers=auth(world["staff"]),
    )
    assert r.status_code == 404


def test_partners_list_only_active_partners(client, db, world):
    make_user(db, "off@x.com", "delivery_partner", active=False)
    r = client.get("/api/tasks/partners", headers=auth(world["staff"]))
    assert sorted(p["id"] for p in r.json()) == sorted([world["p1"].id, world["p2"].id])
