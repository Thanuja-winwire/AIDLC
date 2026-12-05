def _cid(setup):
    return setup["contract"]["id"]


def test_list_and_get_contracts_visibility(alex, jordan, admin, make_user, contract_setup):
    cid = _cid(contract_setup)
    for actor in (alex, jordan, admin):
        assert len(actor.get("/api/contracts").json()) == 1
        assert actor.get(f"/api/contracts/{cid}").status_code == 200
    stranger = make_user("stranger@example.com", "freelancer")
    assert stranger.get("/api/contracts").json() == []
    assert stranger.get(f"/api/contracts/{cid}").status_code == 404
    assert stranger.get(f"/api/contracts/{cid}/messages").status_code == 404
    assert stranger.get(f"/api/contracts/{cid}/milestones").status_code == 404


def test_milestone_crud_and_budget_rule(alex, jordan, contract_setup):
    cid = _cid(contract_setup)
    r = alex.post(f"/api/contracts/{cid}/milestones", {"title": "Design", "amount": 600})
    assert r.status_code == 201 and r.json()["status"] == "pending"
    mid = r.json()["id"]
    over = alex.post(f"/api/contracts/{cid}/milestones", {"title": "Too much", "amount": 500})
    assert over.status_code == 400
    assert alex.post(f"/api/contracts/{cid}/milestones", {"title": "Build", "amount": 400}).status_code == 201
    assert jordan.post(f"/api/contracts/{cid}/milestones", {"title": "X", "amount": 1}).status_code == 403
    assert alex.post(f"/api/contracts/{cid}/milestones", {"title": "X", "amount": 0}).status_code == 422

    upd = alex.put(f"/api/milestones/{mid}", {"title": "Design v2", "amount": 500})
    assert upd.status_code == 200 and upd.json()["title"] == "Design v2"
    assert len(jordan.get(f"/api/contracts/{cid}/milestones").json()) == 2
    assert alex.delete(f"/api/milestones/{mid}").status_code == 204
    assert len(alex.get(f"/api/contracts/{cid}/milestones").json()) == 1


def test_complete_requires_all_milestones_done(alex, jordan, contract_setup):
    cid = _cid(contract_setup)
    r = alex.post(f"/api/contracts/{cid}/complete")
    assert r.status_code == 400  # no milestones
    mid = alex.post(f"/api/contracts/{cid}/milestones", {"title": "All", "amount": 1000}).json()["id"]
    assert alex.post(f"/api/contracts/{cid}/complete").status_code == 400  # not completed
    d = jordan.post(f"/api/milestones/{mid}/deliverables", {"title": "Work", "link": "https://x.test"}).json()
    assert alex.post(f"/api/deliverables/{d['id']}/accept").status_code == 200
    done = alex.post(f"/api/contracts/{cid}/complete")
    assert done.status_code == 200 and done.json()["status"] == "completed"
    assert alex.get(f"/api/projects/{contract_setup['project']['id']}").json()["status"] == "completed"
    # no further milestones / messages on a completed contract
    assert alex.post(f"/api/contracts/{cid}/milestones", {"title": "More", "amount": 1}).status_code == 400
    assert alex.post(f"/api/contracts/{cid}/messages", {"body": "hi"}).status_code == 400
    assert alex.post(f"/api/contracts/{cid}/cancel").status_code == 400


def test_cancel_reopens_project(alex, jordan, contract_setup):
    cid = _cid(contract_setup)
    pid = contract_setup["project"]["id"]
    r = alex.post(f"/api/contracts/{cid}/cancel")
    assert r.status_code == 200 and r.json()["status"] == "cancelled"
    assert alex.get(f"/api/projects/{pid}").json()["status"] == "published"
    assert jordan.post(f"/api/contracts/{cid}/cancel").status_code == 403
    assert alex.post(f"/api/contracts/{cid}/milestones", {"title": "X", "amount": 1}).status_code == 400
