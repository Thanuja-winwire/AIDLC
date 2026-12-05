def test_messages_between_parties(alex, jordan, admin, contract_setup):
    cid = contract_setup["contract"]["id"]
    assert alex.post(f"/api/contracts/{cid}/messages", {"body": "Hello"}).status_code == 201
    r = jordan.post(f"/api/contracts/{cid}/messages", {"body": "Hi Alex"})
    assert r.status_code == 201 and r.json()["sender_role"] == "freelancer"
    msgs = alex.get(f"/api/contracts/{cid}/messages").json()
    assert [m["body"] for m in msgs] == ["Hello", "Hi Alex"]
    assert len(admin.get(f"/api/contracts/{cid}/messages").json()) == 2  # admin read-only
    assert admin.post(f"/api/contracts/{cid}/messages", {"body": "x"}).status_code == 403


def test_message_validation_and_privacy(alex, make_user, contract_setup):
    cid = contract_setup["contract"]["id"]
    assert alex.post(f"/api/contracts/{cid}/messages", {"body": ""}).status_code == 422
    assert alex.post(f"/api/contracts/{cid}/messages", {"body": "   "}).status_code in (400, 422)
    assert alex.post(f"/api/contracts/{cid}/messages", {"body": "x" * 2001}).status_code == 422
    stranger = make_user("stranger@example.com", "client")
    assert stranger.post(f"/api/contracts/{cid}/messages", {"body": "hi"}).status_code == 404


def test_dashboards_per_role(alex, jordan, admin, contract_setup):
    cid = contract_setup["contract"]["id"]
    mid = alex.post(f"/api/contracts/{cid}/milestones", {"title": "M", "amount": 1000}).json()["id"]
    alex.post(f"/api/milestones/{mid}/payments", {"amount": 250})
    c = alex.get("/api/dashboard").json()
    assert c["role"] == "client" and c["active_contracts"] == 1 and c["total_paid"] == 250
    f = jordan.get("/api/dashboard").json()
    assert f["role"] == "freelancer" and f["accepted_proposals"] == 1 and f["total_received"] == 250
    a = admin.get("/api/dashboard").json()
    assert a["role"] == "admin" and a["total_users"] == 3 and a["total_paid"] == 250


def test_health_and_error_envelope(client):
    assert client.get("/api/health").json() == {"status": "ok"}
    r = client.get("/api/projects")
    assert r.status_code == 401 and set(r.json()) == {"detail", "code"}
