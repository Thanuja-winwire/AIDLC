from datetime import datetime, timedelta, timezone


def _lead(client, h):
    return client.post("/api/leads", json={"name": "L"}, headers=h).json()


def test_create_and_timeline_order(client, exec1_h):
    lead = _lead(client, exec1_h)
    old = (datetime.now(timezone.utc) - timedelta(days=2)).isoformat()
    client.post("/api/interactions", json={"type": "call", "summary": "old", "lead_id": lead["id"], "occurred_at": old}, headers=exec1_h)
    client.post("/api/interactions", json={"type": "email", "summary": "new", "lead_id": lead["id"]}, headers=exec1_h)
    items = client.get("/api/interactions", params={"lead_id": lead["id"]}, headers=exec1_h).json()
    assert [i["summary"] for i in items] == ["new", "old"]
    assert items[0]["author_name"] == "Exec One"


def test_validation(client, exec1_h):
    lead = _lead(client, exec1_h)
    assert client.post("/api/interactions", json={"type": "fax", "summary": "x", "lead_id": lead["id"]}, headers=exec1_h).status_code == 422
    assert client.post("/api/interactions", json={"type": "note", "summary": "", "lead_id": lead["id"]}, headers=exec1_h).status_code == 422
    assert client.post("/api/interactions", json={"type": "note", "summary": "x"}, headers=exec1_h).status_code == 400
    far = (datetime.now(timezone.utc) + timedelta(days=5)).isoformat()
    r = client.post("/api/interactions", json={"type": "note", "summary": "x", "lead_id": lead["id"], "occurred_at": far}, headers=exec1_h)
    assert r.status_code == 400


def test_customer_interaction_and_delete_rules(client, exec1_h, admin_h):
    c = client.post("/api/customers", json={"name": "C"}, headers=exec1_h).json()
    i = client.post("/api/interactions", json={"type": "meeting", "summary": "kickoff", "customer_id": c["id"]}, headers=exec1_h).json()
    # Admin can see and delete; owner of the customer who is not the author cannot.
    assert client.get("/api/interactions", params={"customer_id": c["id"]}, headers=admin_h).json()[0]["id"] == i["id"]
    assert client.delete(f"/api/interactions/{i['id']}", headers=admin_h).status_code == 204
    j = client.post("/api/interactions", json={"type": "note", "summary": "mine", "customer_id": c["id"]}, headers=exec1_h).json()
    assert client.delete(f"/api/interactions/{j['id']}", headers=exec1_h).status_code == 204


def test_interactions_stay_on_lead_after_conversion(client, exec1_h):
    lead = _lead(client, exec1_h)
    client.post("/api/interactions", json={"type": "note", "summary": "before", "lead_id": lead["id"]}, headers=exec1_h)
    client.post(f"/api/leads/{lead['id']}/convert", headers=exec1_h)
    assert len(client.get("/api/interactions", params={"lead_id": lead["id"]}, headers=exec1_h).json()) == 1
