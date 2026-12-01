from datetime import timedelta

from app.core.models import DonationHistory, Listing, ListingStatus
from app.expiry_job.service import run_expiry
from tests.test_listings_requests import approve, create_listing, now, submit


def make_delivery(client, auth, qty=5):
    listing = create_listing(client, auth, quantity_total=qty)
    req = submit(client, auth, "ngo", listing["id"], qty, "VOLUNTEER_DELIVERY").json()
    assert approve(client, auth, req["id"], listing).status_code == 200
    board = client.get("/deliveries/board", headers=auth["vol"]).json()
    assert len(board) == 1
    return listing, req, board[0]


def test_claim_race_exactly_one_winner(client, auth):
    _, _, task = make_delivery(client, auth)
    first = client.post(f"/deliveries/{task['id']}/claim", headers=auth["vol"])
    second = client.post(f"/deliveries/{task['id']}/claim", headers=auth["vol2"])
    assert first.status_code == 200 and first.json()["status"] == "CLAIMED"
    assert second.status_code == 409 and second.json()["error"]["code"] == "ALREADY_CLAIMED"
    assert client.get("/deliveries/board", headers=auth["vol2"]).json() == []


def test_full_delivery_flow_and_completion(client, auth):
    listing, req, task = make_delivery(client, auth)
    tid = task["id"]
    # cannot skip steps; non-owner rejected
    assert client.post(f"/deliveries/{tid}/picked-up", headers=auth["vol"]).status_code == 403
    client.post(f"/deliveries/{tid}/claim", headers=auth["vol"])
    assert client.post(f"/deliveries/{tid}/picked-up", headers=auth["vol2"]).status_code == 403
    assert client.post(f"/deliveries/{tid}/delivered", headers=auth["vol"]).status_code == 409
    # receipt unavailable before delivery
    assert client.post(f"/requests/{req['id']}/confirm", headers=auth["ngo"]).status_code == 409
    assert client.post(f"/deliveries/{tid}/picked-up", headers=auth["vol"]).json()["status"] == "PICKED_UP"
    # release not allowed after pickup
    assert client.post(f"/deliveries/{tid}/release", headers=auth["vol"]).status_code == 409
    assert client.post(f"/deliveries/{tid}/delivered", headers=auth["vol"]).json()["status"] == "DELIVERED"
    done = client.post(f"/requests/{req['id']}/confirm", headers=auth["ngo"])
    assert done.status_code == 200 and done.json()["status"] == "COMPLETED"
    vol_hist = client.get("/history", headers=auth["vol"]).json()
    assert len(vol_hist) == 1 and vol_hist[0]["final_status"] == "COMPLETED"
    assert len(client.get("/history", headers=auth["donor"]).json()) == 1
    assert client.get("/history", headers=auth["vol2"]).json() == []
    dash = client.get("/admin/dashboard", headers=auth["admin"]).json()
    assert dash["completed_donations"] == 1 and dash["completed_quantity"] == 5


def test_release_returns_task_to_board(client, auth):
    _, _, task = make_delivery(client, auth)
    client.post(f"/deliveries/{task['id']}/claim", headers=auth["vol"])
    res = client.post(f"/deliveries/{task['id']}/release", headers=auth["vol"])
    assert res.json()["status"] == "OPEN"
    assert len(client.get("/deliveries/board", headers=auth["vol2"]).json()) == 1


def test_cancel_cancels_task_and_removes_from_board(client, auth):
    _, req, task = make_delivery(client, auth)
    client.post(f"/deliveries/{task['id']}/claim", headers=auth["vol"])
    assert client.post(f"/requests/{req['id']}/cancel", headers=auth["donor"]).status_code == 200
    assert client.get("/deliveries/board", headers=auth["vol2"]).json() == []
    notes = client.get("/notifications", headers=auth["vol"]).json()
    assert any(n["type"] == "REQUEST_CANCELLED" for n in notes["items"])


def test_self_pickup_handover_by_donor(client, auth):
    listing = create_listing(client, auth, quantity_total=3)
    req = submit(client, auth, "ngo", listing["id"], 3, "SELF_PICKUP").json()
    client.post(
        f"/requests/{req['id']}/approve",
        json={"pickup_time": (now() + timedelta(hours=2)).isoformat()},
        headers=auth["donor"],
    )
    # pickup time not reached yet
    assert client.post(f"/requests/{req['id']}/confirm", headers=auth["donor"]).status_code == 409
    assert client.post(f"/requests/{req['id']}/confirm", headers=auth["ngo"]).status_code == 403


def test_expiry_job_closes_requests_and_is_idempotent(client, auth, db):
    listing = create_listing(client, auth, quantity_total=10)
    r1 = submit(client, auth, "ngo", listing["id"], 4, "VOLUNTEER_DELIVERY").json()
    approve(client, auth, r1["id"], listing)
    r2 = submit(client, auth, "ngo2", listing["id"], 2).json()
    row = db.get(Listing, __import__("uuid").UUID(listing["id"]))
    row.expiry_at = now() - timedelta(minutes=1)
    db.commit()

    assert run_expiry() == 1
    assert run_expiry() == 0  # idempotent

    db.expire_all()
    row = db.get(Listing, row.id)
    assert row.status == ListingStatus.EXPIRED
    mine = {r["id"]: r for r in client.get("/requests/mine", headers=auth["ngo"]).json()}
    assert mine[r1["id"]]["status"] == "CLOSED" and mine[r1["id"]]["delivery_status"] == "CANCELLED"
    assert client.get("/requests/mine", headers=auth["ngo2"]).json()[0]["status"] == "CLOSED"
    assert db.query(DonationHistory).count() == 2
    assert client.get("/listings", headers=auth["ngo"]).json() == []
    late = submit(client, auth, "ngo2", listing["id"], 1)
    assert late.status_code == 409 and late.json()["error"]["code"] == "LISTING_EXPIRED"
    assert client.get("/deliveries/board", headers=auth["vol"]).json() == []
