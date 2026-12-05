import pytest


@pytest.fixture()
def milestone(alex, contract_setup):
    cid = contract_setup["contract"]["id"]
    return alex.post(f"/api/contracts/{cid}/milestones", {"title": "Design", "amount": 500}).json()


def test_submit_reject_resubmit_accept(alex, jordan, milestone):
    mid = milestone["id"]
    d1 = jordan.post(f"/api/milestones/{mid}/deliverables", {"title": "Draft", "notes": "first pass"})
    assert d1.status_code == 201 and d1.json()["status"] == "submitted"
    assert alex.get(f"/api/milestones/{mid}/deliverables").json()[0]["title"] == "Draft"

    assert alex.post(f"/api/deliverables/{d1.json()['id']}/reject", {"feedback": " "}).status_code in (400, 422)
    rej = alex.post(f"/api/deliverables/{d1.json()['id']}/reject", {"feedback": "Needs work"})
    assert rej.status_code == 200 and rej.json()["feedback"] == "Needs work"
    assert alex.post(f"/api/deliverables/{d1.json()['id']}/accept").status_code == 400  # already decided

    d2 = jordan.post(f"/api/milestones/{mid}/deliverables", {"title": "Final", "link": "https://example.com/final"}).json()
    assert alex.post(f"/api/deliverables/{d2['id']}/accept").json()["status"] == "accepted"
    ms = alex.get(f"/api/contracts/{milestone['contract_id']}/milestones").json()
    assert ms[0]["status"] == "completed"
    assert jordan.post(f"/api/milestones/{mid}/deliverables", {"title": "Extra", "notes": "n"}).status_code == 400
    assert len(alex.get(f"/api/milestones/{mid}/deliverables").json()) == 2  # history retained


def test_deliverable_validation_and_roles(alex, jordan, milestone, make_user):
    mid = milestone["id"]
    assert jordan.post(f"/api/milestones/{mid}/deliverables", {"title": "No content"}).status_code == 400
    assert jordan.post(f"/api/milestones/{mid}/deliverables", {"title": "Bad", "link": "ftp://x"}).status_code == 400
    assert alex.post(f"/api/milestones/{mid}/deliverables", {"title": "T", "notes": "n"}).status_code == 403
    stranger = make_user("stranger@example.com", "freelancer")
    assert stranger.post(f"/api/milestones/{mid}/deliverables", {"title": "T", "notes": "n"}).status_code == 404


def test_rejected_milestone_stays_in_progress(alex, jordan, milestone):
    mid = milestone["id"]
    d = jordan.post(f"/api/milestones/{mid}/deliverables", {"title": "D", "notes": "n"}).json()
    assert alex.get(f"/api/contracts/{milestone['contract_id']}/milestones").json()[0]["status"] == "in_progress"
    alex.post(f"/api/deliverables/{d['id']}/reject", {"feedback": "no"})
    assert alex.get(f"/api/contracts/{milestone['contract_id']}/milestones").json()[0]["status"] == "in_progress"


def test_record_payments_and_summary(alex, jordan, admin, milestone):
    mid, cid = milestone["id"], milestone["contract_id"]
    r = alex.post(f"/api/milestones/{mid}/payments", {"amount": 200, "method_note": "bank transfer"})
    assert r.status_code == 201 and r.json()["status"] == "paid"
    assert admin.post(f"/api/milestones/{mid}/payments", {"amount": 100}).status_code == 201
    over = alex.post(f"/api/milestones/{mid}/payments", {"amount": 250})
    assert over.status_code == 400
    assert alex.post(f"/api/milestones/{mid}/payments", {"amount": 200}).status_code == 201  # exactly fills 500
    assert alex.post(f"/api/milestones/{mid}/payments", {"amount": 0}).status_code == 422
    assert jordan.post(f"/api/milestones/{mid}/payments", {"amount": 10}).status_code == 403

    summary = jordan.get(f"/api/contracts/{cid}/payments").json()
    assert summary["contract_amount"] == 1000 and summary["total_paid"] == 500
    assert len(summary["payments"]) == 3
    assert alex.get(f"/api/contracts/{cid}/milestones").json()[0]["paid_total"] == 500


def test_failed_payment_does_not_count(alex, milestone):
    mid = milestone["id"]
    assert alex.post(f"/api/milestones/{mid}/payments", {"amount": 500, "status": "failed"}).status_code == 201
    assert alex.post(f"/api/milestones/{mid}/payments", {"amount": 500}).status_code == 201


def test_payment_not_allowed_on_cancelled_contract(alex, milestone):
    alex.post(f"/api/contracts/{milestone['contract_id']}/cancel")
    assert alex.post(f"/api/milestones/{milestone['id']}/payments", {"amount": 10}).status_code == 400
