from datetime import datetime, timedelta, timezone


def iso(delta_hours):
    return (datetime.now(timezone.utc) + timedelta(hours=delta_hours)).isoformat().replace("+00:00", "Z")


def _customer(client, h):
    return client.post("/api/customers", json={"name": "C"}, headers=h).json()


def _reminder(client, h, cid, hours, title="Follow up"):
    r = client.post("/api/reminders", json={"title": title, "due_at": iso(hours), "customer_id": cid}, headers=h)
    assert r.status_code == 201, r.text
    return r.json()


def test_create_requires_exactly_one_target(client, exec1_h):
    c = _customer(client, exec1_h)
    lead = client.post("/api/leads", json={"name": "L"}, headers=exec1_h).json()
    base = {"title": "T", "due_at": iso(5)}
    assert client.post("/api/reminders", json=base, headers=exec1_h).status_code == 400
    both = {**base, "customer_id": c["id"], "lead_id": lead["id"]}
    assert client.post("/api/reminders", json=both, headers=exec1_h).status_code == 400
    assert client.post("/api/reminders", json={**base, "customer_id": 9999}, headers=exec1_h).status_code == 400
    assert client.post("/api/reminders", json={"due_at": iso(1), "customer_id": c["id"]}, headers=exec1_h).status_code == 422


def test_filters_overdue_and_upcoming(client, exec1_h):
    c = _customer(client, exec1_h)
    past = _reminder(client, exec1_h, c["id"], -48, "past")
    future = _reminder(client, exec1_h, c["id"], 72, "future")
    assert past["is_overdue"] is True and future["is_overdue"] is False
    overdue = client.get("/api/reminders", params={"due": "overdue"}, headers=exec1_h).json()
    assert [r["id"] for r in overdue["items"]] == [past["id"]]
    upcoming = client.get("/api/reminders", params={"due": "upcoming"}, headers=exec1_h).json()
    assert [r["id"] for r in upcoming["items"]] == [future["id"]]
    assert client.get("/api/reminders", params={"customer_id": c["id"]}, headers=exec1_h).json()["total"] == 2


def test_complete_idempotent_and_locks_edit(client, exec1_h):
    c = _customer(client, exec1_h)
    r = _reminder(client, exec1_h, c["id"], 5)
    done = client.post(f"/api/reminders/{r['id']}/complete", headers=exec1_h).json()
    assert done["status"] == "completed" and done["completed_at"]
    again = client.post(f"/api/reminders/{r['id']}/complete", headers=exec1_h).json()
    assert again["completed_at"] == done["completed_at"]
    assert client.patch(f"/api/reminders/{r['id']}", json={"title": "x"}, headers=exec1_h).status_code == 400
    assert client.get("/api/reminders", params={"due": "overdue"}, headers=exec1_h).json()["total"] == 0


def test_reschedule_and_delete(client, exec1_h):
    c = _customer(client, exec1_h)
    r = _reminder(client, exec1_h, c["id"], 5)
    upd = client.patch(f"/api/reminders/{r['id']}", json={"due_at": iso(30)}, headers=exec1_h)
    assert upd.status_code == 200
    assert client.delete(f"/api/reminders/{r['id']}", headers=exec1_h).status_code == 204
    assert client.get("/api/reminders", headers=exec1_h).json()["total"] == 0


def test_notification_count_counts_own_overdue(client, exec1_h, admin_h):
    c = _customer(client, exec1_h)
    _reminder(client, exec1_h, c["id"], -3)
    _reminder(client, exec1_h, c["id"], 100)
    n = client.get("/api/notifications/count", headers=exec1_h).json()
    assert n["overdue"] == 1 and n["count"] == n["overdue"] + n["due_today"]
    # Admin's own count excludes the executive's reminders.
    assert client.get("/api/notifications/count", headers=admin_h).json()["count"] == 0
