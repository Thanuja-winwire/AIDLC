from datetime import datetime, timedelta, timezone

from app.core.models import Listing, ListingStatus


def iso(dt):
    return dt.astimezone(timezone.utc).isoformat()


def now():
    return datetime.now(timezone.utc)


def listing_body(**kw):
    n = now()
    body = {
        "title": "Fresh bread",
        "category": "BAKERY",
        "quantity_total": 10,
        "unit": "kg",
        "expiry_at": iso(n + timedelta(days=2)),
        "pickup_address": "1 Main St",
        "pickup_window_start": iso(n + timedelta(hours=1)),
        "pickup_window_end": iso(n + timedelta(hours=10)),
        "allergen_notes": "Gluten",
    }
    body.update(kw)
    return body


def create_listing(client, auth, **kw):
    res = client.post("/listings", json=listing_body(**kw), headers=auth["donor"])
    assert res.status_code == 201, res.text
    return res.json()


def submit(client, auth, who, listing_id, qty, fulfilment="SELF_PICKUP"):
    return client.post(
        "/requests",
        json={"listing_id": listing_id, "quantity": qty, "fulfilment": fulfilment},
        headers=auth[who],
    )


def approve(client, auth, request_id, listing):
    return client.post(
        f"/requests/{request_id}/approve",
        json={"pickup_time": listing["pickup_window_start"]},
        headers=auth["donor"],
    )


def test_listing_validation(client, auth):
    n = now()
    bad = listing_body(expiry_at=iso(n - timedelta(hours=1)))
    assert client.post("/listings", json=bad, headers=auth["donor"]).status_code == 422
    bad = listing_body(pickup_window_end=iso(n + timedelta(days=5)))
    assert client.post("/listings", json=bad, headers=auth["donor"]).status_code == 422
    assert client.post("/listings", json=listing_body(), headers=auth["ngo"]).status_code == 403


def test_browse_filters_and_expiring_soon(client, auth):
    create_listing(client, auth)
    n = now()
    soon = create_listing(client, auth, title="Soon", expiry_at=iso(n + timedelta(hours=5)), pickup_window_end=iso(n + timedelta(hours=4)))
    res = client.get("/listings", headers=auth["ngo"])
    assert [i["title"] for i in res.json()][0] == "Soon"
    assert res.json()[0]["expiring_soon"] is True and res.json()[1]["expiring_soon"] is False
    res = client.get("/listings?category=DAIRY", headers=auth["ngo"])
    assert res.json() == []
    assert soon["quantity_remaining"] == 10


def test_request_quantity_and_duplicate_rules(client, auth):
    listing = create_listing(client, auth)
    over = submit(client, auth, "ngo", listing["id"], 11)
    assert over.status_code == 409 and over.json()["error"]["code"] == "QUANTITY_EXCEEDED"
    assert over.json()["error"]["details"]["remaining"] == 10
    ok = submit(client, auth, "ngo", listing["id"], 4)
    assert ok.status_code == 201
    dup = submit(client, auth, "ngo", listing["id"], 1)
    assert dup.status_code == 409 and dup.json()["error"]["code"] == "DUPLICATE_REQUEST"


def test_pending_does_not_reserve_and_last_quantity_race(client, auth):
    listing = create_listing(client, auth, quantity_total=5)
    r1 = submit(client, auth, "ngo", listing["id"], 5).json()
    r2 = submit(client, auth, "ngo2", listing["id"], 5).json()
    assert client.get(f"/listings/{listing['id']}", headers=auth["ngo"]).json()["quantity_remaining"] == 5
    assert approve(client, auth, r1["id"], listing).status_code == 200
    res = approve(client, auth, r2["id"], listing)
    assert res.status_code == 409 and res.json()["error"]["code"] == "QUANTITY_EXCEEDED"
    detail = client.get(f"/listings/{listing['id']}", headers=auth["donor"]).json()
    assert detail["status"] == "FULLY_RESERVED" and detail["quantity_remaining"] == 0


def test_cancel_returns_quantity_and_records_history(client, auth):
    listing = create_listing(client, auth, quantity_total=5)
    r1 = submit(client, auth, "ngo", listing["id"], 5).json()
    approve(client, auth, r1["id"], listing)
    cancel = client.post(f"/requests/{r1['id']}/cancel", headers=auth["ngo"])
    assert cancel.status_code == 200 and cancel.json()["status"] == "CANCELLED"
    detail = client.get(f"/listings/{listing['id']}", headers=auth["donor"]).json()
    assert detail["status"] == "AVAILABLE" and detail["quantity_remaining"] == 5
    hist = client.get("/history", headers=auth["ngo"]).json()
    assert len(hist) == 1 and hist[0]["final_status"] == "CANCELLED"
    # a new request can now be submitted
    assert submit(client, auth, "ngo", listing["id"], 2).status_code == 201


def test_approve_pickup_time_must_be_in_window(client, auth):
    listing = create_listing(client, auth)
    r = submit(client, auth, "ngo", listing["id"], 1).json()
    late = iso(now() + timedelta(days=1))
    res = client.post(f"/requests/{r['id']}/approve", json={"pickup_time": late}, headers=auth["donor"])
    assert res.status_code == 422


def test_decline_and_notifications(client, auth):
    listing = create_listing(client, auth)
    r = submit(client, auth, "ngo", listing["id"], 1).json()
    donor_notes = client.get("/notifications", headers=auth["donor"]).json()
    assert donor_notes["unread_count"] == 1
    res = client.post(f"/requests/{r['id']}/decline", json={"reason": "No stock"}, headers=auth["donor"])
    assert res.json()["status"] == "DECLINED"
    ngo_notes = client.get("/notifications", headers=auth["ngo"]).json()
    assert ngo_notes["unread_count"] == 1
    client.post(f"/notifications/{ngo_notes['items'][0]['id']}/read", headers=auth["ngo"])
    assert client.get("/notifications", headers=auth["ngo"]).json()["unread_count"] == 0
    # cannot read someone else's notification
    nid = donor_notes["items"][0]["id"]
    assert client.post(f"/notifications/{nid}/read", headers=auth["ngo"]).status_code == 404


def test_withdraw_rules(client, auth):
    listing = create_listing(client, auth)
    r = submit(client, auth, "ngo", listing["id"], 1).json()
    ok = client.post(f"/listings/{listing['id']}/withdraw", headers=auth["donor"])
    assert ok.status_code == 200 and ok.json()["status"] == "WITHDRAWN"
    req = client.get("/requests/mine", headers=auth["ngo"]).json()[0]
    assert req["id"] == r["id"] and req["status"] == "CLOSED"
    listing2 = create_listing(client, auth)
    r2 = submit(client, auth, "ngo", listing2["id"], 1).json()
    approve(client, auth, r2["id"], listing2)
    blocked = client.post(f"/listings/{listing2['id']}/withdraw", headers=auth["donor"])
    assert blocked.status_code == 409
    edit = client.patch(f"/listings/{listing2['id']}", json={"title": "x"}, headers=auth["donor"])
    assert edit.status_code == 409


def test_admin_user_management_and_dashboard(client, auth, db):
    from app.core.models import Role, UserStatus
    from tests.conftest import make_user

    pending = make_user(db, "p@x.org", Role.NGO, status=UserStatus.PENDING)
    res = client.get("/admin/users?status=PENDING", headers=auth["admin"])
    assert [u["email"] for u in res.json()] == ["p@x.org"]
    assert client.post(f"/admin/users/{pending.id}/approve", headers=auth["admin"]).json()["status"] == "ACTIVE"
    assert client.get("/admin/users", headers=auth["ngo"]).status_code == 403
    me = client.get("/auth/me", headers=auth["admin"]).json()
    assert client.post(f"/admin/users/{me['id']}/deactivate", headers=auth["admin"]).status_code == 403
    dash = client.get("/admin/dashboard", headers=auth["admin"]).json()
    assert dash["completed_donations"] == 0 and dash["active_listings"] == 0
