def _stages(client, h):
    return {s["name"]: s for s in client.get("/api/pipeline/stages", headers=h).json()}


def _lead(client, h, value=100):
    return client.post("/api/leads", json={"name": "L", "estimated_value": value}, headers=h).json()


def test_default_stages_seeded_in_order(client, exec1_h):
    names = [s["name"] for s in client.get("/api/pipeline/stages", headers=exec1_h).json()]
    assert names == ["New", "Contacted", "Qualified", "Proposal", "Negotiation", "Won", "Lost"]


def test_move_updates_status_and_history(client, exec1_h):
    st = _stages(client, exec1_h)
    lead = _lead(client, exec1_h)
    won = client.post(f"/api/pipeline/leads/{lead['id']}/move", json={"stage_id": st["Won"]["id"]}, headers=exec1_h)
    assert won.status_code == 200 and won.json()["status"] == "won"
    lost = client.post(f"/api/pipeline/leads/{lead['id']}/move", json={"stage_id": st["Lost"]["id"]}, headers=exec1_h)
    assert lost.json()["status"] == "lost"
    reopened = client.post(f"/api/pipeline/leads/{lead['id']}/move", json={"stage_id": st["Qualified"]["id"]}, headers=exec1_h)
    assert reopened.json()["status"] == "open"
    hist = client.get(f"/api/pipeline/leads/{lead['id']}/history", headers=exec1_h).json()
    assert len(hist) == 4 and hist[-1]["to_stage_name"] == "Qualified"


def test_move_same_stage_is_noop(client, exec1_h):
    st = _stages(client, exec1_h)
    lead = _lead(client, exec1_h)
    r = client.post(f"/api/pipeline/leads/{lead['id']}/move", json={"stage_id": st["New"]["id"]}, headers=exec1_h)
    assert r.status_code == 200
    assert len(client.get(f"/api/pipeline/leads/{lead['id']}/history", headers=exec1_h).json()) == 1


def test_move_unknown_stage_and_converted(client, exec1_h):
    st = _stages(client, exec1_h)
    lead = _lead(client, exec1_h)
    assert client.post(f"/api/pipeline/leads/{lead['id']}/move", json={"stage_id": 9999}, headers=exec1_h).status_code == 404
    client.post(f"/api/leads/{lead['id']}/convert", headers=exec1_h)
    r = client.post(f"/api/pipeline/leads/{lead['id']}/move", json={"stage_id": st["Contacted"]["id"]}, headers=exec1_h)
    assert r.status_code == 400


def test_board_counts_and_totals(client, exec1_h):
    st = _stages(client, exec1_h)
    _lead(client, exec1_h, 100)
    b = _lead(client, exec1_h, 250)
    client.post(f"/api/pipeline/leads/{b['id']}/move", json={"stage_id": st["Qualified"]["id"]}, headers=exec1_h)
    board = client.get("/api/pipeline/board", headers=exec1_h).json()
    assert len(board) == 7
    new_col = next(c for c in board if c["stage"]["name"] == "New")
    qual = next(c for c in board if c["stage"]["name"] == "Qualified")
    assert new_col["count"] == 1 and new_col["total_value"] == 100
    assert qual["count"] == 1 and qual["total_value"] == 250 and qual["leads"][0]["id"] == b["id"]


def test_stage_admin_create_rename_reorder_delete(client, admin_h):
    created = client.post("/api/pipeline/stages", json={"name": "Demo"}, headers=admin_h)
    assert created.status_code == 201
    sid = created.json()["id"]
    assert client.post("/api/pipeline/stages", json={"name": "demo"}, headers=admin_h).status_code == 409
    assert client.patch(f"/api/pipeline/stages/{sid}", json={"name": "Demo2"}, headers=admin_h).json()["name"] == "Demo2"
    client.patch(f"/api/pipeline/stages/{sid}", json={"position": 0}, headers=admin_h)
    stages = client.get("/api/pipeline/stages", headers=admin_h).json()
    assert stages[0]["id"] == sid and [s["position"] for s in stages] == list(range(len(stages)))
    assert client.delete(f"/api/pipeline/stages/{sid}", headers=admin_h).status_code == 204


def test_stage_delete_rules(client, admin_h):
    st = _stages(client, admin_h)
    assert client.delete(f"/api/pipeline/stages/{st['Won']['id']}", headers=admin_h).status_code == 400
    _lead(client, admin_h)
    assert client.delete(f"/api/pipeline/stages/{st['New']['id']}", headers=admin_h).status_code == 409
