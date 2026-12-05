PROJECT = {"title": "Build site", "description": "A site", "budget": 1000, "requirements": ["Home page", "Contact form"]}
PROPOSAL = {"cover_letter": "Hire me", "bid_amount": 900, "estimated_days": 10}


def _published(alex):
    p = alex.post("/api/projects", PROJECT).json()
    assert alex.post(f"/api/projects/{p['id']}/publish").status_code == 200
    return p


def test_create_publish_and_list(alex, jordan):
    r = alex.post("/api/projects", PROJECT)
    assert r.status_code == 201
    p = r.json()
    assert p["status"] == "draft" and [x["text"] for x in p["requirements"]] == ["Home page", "Contact form"]
    assert jordan.get("/api/projects").json() == []  # drafts are not visible to freelancers
    assert jordan.get(f"/api/projects/{p['id']}").status_code == 404
    assert alex.post(f"/api/projects/{p['id']}/publish").json()["status"] == "published"
    assert len(jordan.get("/api/projects").json()) == 1
    assert alex.post(f"/api/projects/{p['id']}/publish").status_code == 400


def test_publish_requires_requirement_and_validation(alex):
    p = alex.post("/api/projects", {**PROJECT, "requirements": []}).json()
    r = alex.post(f"/api/projects/{p['id']}/publish")
    assert r.status_code == 400 and r.json()["code"] == "VALIDATION_ERROR"
    assert alex.post("/api/projects", {**PROJECT, "budget": 0}).status_code == 422
    assert alex.post("/api/projects", {**PROJECT, "budget": 10.555}).status_code == 422
    assert alex.post("/api/projects", {**PROJECT, "deadline": "2000-01-01"}).status_code == 400


def test_role_and_ownership_rules(alex, jordan, make_user):
    assert jordan.post("/api/projects", PROJECT).status_code == 403
    p = _published(alex)
    other = make_user("other@example.com", "client")
    assert other.get(f"/api/projects/{p['id']}").status_code == 404
    assert other.put(f"/api/projects/{p['id']}", PROJECT).status_code == 404
    assert alex.put(f"/api/projects/{p['id']}", {**PROJECT, "title": "Renamed"}).json()["title"] == "Renamed"


def test_browse_filters(alex, jordan):
    _published(alex)
    assert len(jordan.get("/api/projects?q=site").json()) == 1
    assert jordan.get("/api/projects?q=nothing").json() == []
    assert len(jordan.get("/api/projects?min_budget=500&max_budget=1500").json()) == 1
    assert jordan.get("/api/projects?min_budget=5000").json() == []


def test_close_project(alex):
    p = alex.post("/api/projects", PROJECT).json()
    assert alex.post(f"/api/projects/{p['id']}/close").json()["status"] == "closed"


def test_submit_duplicate_and_withdraw(alex, jordan):
    p = _published(alex)
    r = jordan.post(f"/api/projects/{p['id']}/proposals", PROPOSAL)
    assert r.status_code == 201 and r.json()["status"] == "pending"
    dup = jordan.post(f"/api/projects/{p['id']}/proposals", PROPOSAL)
    assert dup.status_code == 409 and dup.json()["code"] == "DUPLICATE_PROPOSAL"
    assert alex.post(f"/api/projects/{p['id']}/proposals", PROPOSAL).status_code == 403
    assert len(jordan.get("/api/proposals/mine").json()) == 1
    assert jordan.post(f"/api/proposals/{r.json()['id']}/withdraw").json()["status"] == "withdrawn"
    assert jordan.post(f"/api/proposals/{r.json()['id']}/withdraw").status_code == 400


def test_cannot_propose_on_draft(alex, jordan):
    p = alex.post("/api/projects", PROJECT).json()
    assert jordan.post(f"/api/projects/{p['id']}/proposals", PROPOSAL).status_code == 404


def test_client_sees_proposals_freelancer_sees_only_own(alex, jordan, make_user):
    p = _published(alex)
    other = make_user("sam@example.com", "freelancer")
    jordan.post(f"/api/projects/{p['id']}/proposals", PROPOSAL)
    other.post(f"/api/projects/{p['id']}/proposals", PROPOSAL)
    assert len(alex.get(f"/api/projects/{p['id']}/proposals").json()) == 2
    assert len(jordan.get(f"/api/projects/{p['id']}/proposals").json()) == 1


def test_accept_proposal_is_atomic(alex, jordan, make_user):
    p = _published(alex)
    other = make_user("sam@example.com", "freelancer")
    a = jordan.post(f"/api/projects/{p['id']}/proposals", PROPOSAL).json()
    b = other.post(f"/api/projects/{p['id']}/proposals", PROPOSAL).json()
    r = alex.post(f"/api/proposals/{a['id']}/accept")
    assert r.status_code == 200
    contract = r.json()
    assert contract["status"] == "active" and contract["amount"] == 900
    assert alex.get(f"/api/projects/{p['id']}").json()["status"] == "in_progress"
    statuses = {x["id"]: x["status"] for x in alex.get(f"/api/projects/{p['id']}/proposals").json()}
    assert statuses == {a["id"]: "accepted", b["id"]: "rejected"}
    assert alex.post(f"/api/proposals/{b['id']}/accept").status_code == 400
    assert alex.post(f"/api/projects/{p['id']}/close").status_code == 400


def test_reject_proposal(alex, jordan):
    p = _published(alex)
    a = jordan.post(f"/api/projects/{p['id']}/proposals", PROPOSAL).json()
    assert alex.post(f"/api/proposals/{a['id']}/reject").json()["status"] == "rejected"
    assert jordan.post(f"/api/proposals/{a['id']}/accept").status_code == 403
