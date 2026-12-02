def _customer(client, headers, name="Acme"):
    r = client.post("/api/customers", json={"name": name}, headers=headers)
    assert r.status_code == 201
    return r.json()


def _lead(client, headers, name="Lead"):
    r = client.post("/api/leads", json={"name": name, "estimated_value": 100}, headers=headers)
    assert r.status_code == 201
    return r.json()


def test_executive_cannot_see_others_customer(client, exec1_h, exec2_h, admin_h):
    c = _customer(client, exec1_h)
    assert client.get(f"/api/customers/{c['id']}", headers=exec2_h).status_code == 404
    assert client.patch(f"/api/customers/{c['id']}", json={"name": "X"}, headers=exec2_h).status_code == 404
    assert client.get("/api/customers", headers=exec2_h).json()["total"] == 0
    assert client.get(f"/api/customers/{c['id']}", headers=admin_h).status_code == 200


def test_executive_cannot_see_others_lead_or_move_it(client, exec1_h, exec2_h):
    lead = _lead(client, exec1_h)
    assert client.get(f"/api/leads/{lead['id']}", headers=exec2_h).status_code == 404
    stages = client.get("/api/pipeline/stages", headers=exec2_h).json()
    r = client.post(f"/api/pipeline/leads/{lead['id']}/move", json={"stage_id": stages[1]["id"]}, headers=exec2_h)
    assert r.status_code == 404
    assert client.post(f"/api/leads/{lead['id']}/convert", headers=exec2_h).status_code == 404


def test_admin_only_routes_forbidden_for_executive(client, exec1, exec1_h):
    assert client.get("/api/users", headers=exec1_h).status_code == 403
    assert client.post("/api/users", json={"name": "a", "email": "a@b.co", "password": "longenough1"}, headers=exec1_h).status_code == 403
    assert client.post("/api/pipeline/stages", json={"name": "Z"}, headers=exec1_h).status_code == 403
    assert client.get("/api/reports/breakdown", headers=exec1_h).status_code == 403
    c = _customer(client, exec1_h)
    assert client.patch(f"/api/customers/{c['id']}/owner", json={"owner_id": exec1.id}, headers=exec1_h).status_code == 403


def test_reminders_and_interactions_scoped(client, exec1_h, exec2_h):
    lead = _lead(client, exec1_h)
    r = client.post(
        "/api/reminders", json={"title": "Call", "due_at": "2030-01-01T10:00:00Z", "lead_id": lead["id"]}, headers=exec1_h
    )
    assert r.status_code == 201
    assert client.post(f"/api/reminders/{r.json()['id']}/complete", headers=exec2_h).status_code == 404
    assert client.get("/api/reminders", headers=exec2_h).json()["total"] == 0
    i = client.post("/api/interactions", json={"type": "note", "summary": "hi", "lead_id": lead["id"]}, headers=exec1_h)
    assert i.status_code == 201
    assert client.get("/api/interactions", params={"lead_id": lead["id"]}, headers=exec2_h).json() == []
    other = client.post("/api/interactions", json={"type": "note", "summary": "x", "lead_id": lead["id"]}, headers=exec2_h)
    assert other.status_code == 400


def test_reports_scoped_for_executive(client, exec1_h, exec2_h):
    _lead(client, exec1_h)
    assert client.get("/api/reports/summary", headers=exec1_h).json()["leads_created"] == 1
    assert client.get("/api/reports/summary", headers=exec2_h).json()["leads_created"] == 0
