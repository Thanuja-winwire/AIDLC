def _create(client, h, **kw):
    body = {"name": "Lead A", "estimated_value": 500, **kw}
    r = client.post("/api/leads", json=body, headers=h)
    assert r.status_code == 201, r.text
    return r.json()


def test_create_defaults_to_first_stage_and_history(client, exec1_h):
    lead = _create(client, exec1_h)
    assert lead["stage_name"] == "New" and lead["status"] == "open"
    hist = client.get(f"/api/pipeline/leads/{lead['id']}/history", headers=exec1_h).json()
    assert len(hist) == 1 and hist[0]["from_stage_name"] is None and hist[0]["to_stage_name"] == "New"


def test_create_validation(client, exec1_h):
    assert client.post("/api/leads", json={"name": "", "estimated_value": 1}, headers=exec1_h).status_code == 422
    assert client.post("/api/leads", json={"name": "A", "estimated_value": -5}, headers=exec1_h).status_code == 422
    assert client.post("/api/leads", json={"name": "A", "stage_id": 9999}, headers=exec1_h).status_code == 400


def test_create_in_won_stage_derives_status(client, exec1_h):
    won = [s for s in client.get("/api/pipeline/stages", headers=exec1_h).json() if s["is_won"]][0]
    assert _create(client, exec1_h, stage_id=won["id"])["status"] == "won"


def test_filters_and_update(client, exec1_h):
    a = _create(client, exec1_h, name="Alpha", source="web")
    _create(client, exec1_h, name="Beta", source="referral")
    assert client.get("/api/leads", params={"q": "alp"}, headers=exec1_h).json()["total"] == 1
    assert client.get("/api/leads", params={"source": "ref"}, headers=exec1_h).json()["total"] == 1
    assert client.get("/api/leads", params={"status": "won"}, headers=exec1_h).json()["total"] == 0
    r = client.patch(f"/api/leads/{a['id']}", json={"estimated_value": 900}, headers=exec1_h)
    assert r.status_code == 200 and r.json()["estimated_value"] == 900


def test_convert_lead(client, exec1_h):
    lead = _create(client, exec1_h, name="Convert Me", company="Co", email="c@co.com")
    r = client.post(f"/api/leads/{lead['id']}/convert", headers=exec1_h)
    assert r.status_code == 200
    customer = r.json()
    assert customer["name"] == "Convert Me" and customer["company"] == "Co"
    after = client.get(f"/api/leads/{lead['id']}", headers=exec1_h).json()
    assert after["status"] == "converted" and after["customer_id"] == customer["id"]
    assert client.post(f"/api/leads/{lead['id']}/convert", headers=exec1_h).status_code == 400
    assert client.get(f"/api/customers/{customer['id']}", headers=exec1_h).status_code == 200


def test_convert_with_existing_customer_links_no_new(client, exec1_h):
    c = client.post("/api/customers", json={"name": "Existing"}, headers=exec1_h).json()
    lead = _create(client, exec1_h, customer_id=c["id"])
    r = client.post(f"/api/leads/{lead['id']}/convert", headers=exec1_h)
    assert r.json()["id"] == c["id"]
    assert client.get("/api/customers", headers=exec1_h).json()["total"] == 1


def test_admin_reassigns_lead(client, exec1_h, exec2, admin_h):
    lead = _create(client, exec1_h)
    r = client.patch(f"/api/leads/{lead['id']}/owner", json={"owner_id": exec2.id}, headers=admin_h)
    assert r.status_code == 200 and r.json()["owner_id"] == exec2.id
