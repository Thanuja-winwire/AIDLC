from datetime import datetime, timedelta, timezone


def iso(delta_hours):
    return (datetime.now(timezone.utc) + timedelta(hours=delta_hours)).isoformat()


def test_entry_exit_fee_payment_flow(client, admin, attendant, lot):
    r = client.post("/api/parking/entries", headers=attendant, json={"plate": "ab-123", "vehicle_type": "CAR"})
    assert r.status_code == 201, r.text
    rec = r.json()
    assert rec["plate"] == "AB123" and rec["status"] == "ACTIVE"
    # same vehicle cannot enter twice
    assert client.post("/api/parking/entries", headers=attendant,
                       json={"plate": "AB123", "vehicle_type": "CAR"}).status_code == 409
    # unpaid exit needs confirmation
    r = client.post(f"/api/parking/records/{rec['id']}/exit", headers=attendant, json={})
    assert r.status_code == 409 and r.json()["error"]["code"] == "UNPAID_BALANCE"
    r = client.post(f"/api/parking/records/{rec['id']}/exit", headers=attendant,
                    json={"payment": {"amount": 2, "method": "CASH"}, "confirm_unpaid": True})
    assert r.status_code == 200, r.text
    done = r.json()
    assert done["status"] == "COMPLETED" and done["fee_amount"] == 5.0 and done["balance"] == 3.0
    # overpayment rejected, exact payment accepted
    assert client.post(f"/api/parking/records/{rec['id']}/payments", headers=attendant,
                       json={"amount": 4, "method": "CARD"}).status_code == 422
    r = client.post(f"/api/parking/records/{rec['id']}/payments", headers=attendant,
                    json={"amount": 3, "method": "CARD"})
    assert r.status_code == 201 and r.json()["balance"] == 0
    # slot is free again
    av = client.get("/api/availability", headers=attendant).json()
    assert av[0]["available"] == 2 and av[0]["occupied"] == 0
    audit = client.get("/api/audit", headers=admin).json()
    assert {"ENTRY", "EXIT", "PAYMENT"} <= {a["action"] for a in audit}


def test_slot_exclusivity_and_type_mismatch(client, attendant, lot):
    _, slots = lot
    sid = slots[0]["id"]
    assert client.post("/api/parking/entries", headers=attendant,
                       json={"plate": "CAR1", "vehicle_type": "CAR", "slot_id": sid}).status_code == 201
    assert client.post("/api/parking/entries", headers=attendant,
                       json={"plate": "CAR2", "vehicle_type": "CAR", "slot_id": sid}).status_code == 409
    assert client.post("/api/parking/entries", headers=attendant,
                       json={"plate": "MOTO1", "vehicle_type": "MOTORCYCLE", "slot_id": slots[1]["id"]}).status_code == 422


def test_reservation_conflict_and_ownership(client, customer, attendant, lot):
    _, slots = lot
    v = client.post("/api/vehicles", headers=customer, json={"plate": "my 1", "vehicle_type": "CAR"}).json()
    body = {"vehicle_id": v["id"], "slot_id": slots[0]["id"], "start_time": iso(1), "end_time": iso(3)}
    r = client.post("/api/reservations", headers=customer, json=body)
    assert r.status_code == 201, r.text
    # second customer cannot double-book the slot or use someone else's vehicle
    client.post("/api/auth/register", json={"email": "c2@example.com", "password": "Custom456", "full_name": "C2"})
    from conftest import login
    c2 = login(client, "c2@example.com", "Custom456")
    v2 = client.post("/api/vehicles", headers=c2, json={"plate": "oth2", "vehicle_type": "CAR"}).json()
    assert client.post("/api/reservations", headers=c2, json={**body, "vehicle_id": v2["id"]}).status_code == 409
    assert client.post("/api/reservations", headers=c2, json={**body, "vehicle_id": v["id"]}).status_code == 404
    # customer cannot see foreign vehicles / reservations
    assert client.get("/api/vehicles", headers=c2).json()[0]["plate"] == "OTH2"
    assert client.post(f"/api/reservations/{r.json()['id']}/cancel", headers=c2).status_code == 404
    # owner cancels, then slot can be booked
    assert client.post(f"/api/reservations/{r.json()['id']}/cancel", headers=customer).json()["status"] == "CANCELLED"
    assert client.post("/api/reservations", headers=c2, json={**body, "vehicle_id": v2["id"]}).status_code == 201


def test_reservation_honored_at_entry(client, customer, attendant, lot):
    _, slots = lot
    v = client.post("/api/vehicles", headers=customer, json={"plate": "RES1", "vehicle_type": "CAR"}).json()
    start = datetime.now(timezone.utc) + timedelta(minutes=5)
    r = client.post("/api/reservations", headers=customer, json={
        "vehicle_id": v["id"], "slot_id": slots[0]["id"], "start_time": start.isoformat(),
        "end_time": (start + timedelta(hours=2)).isoformat()})
    assert r.status_code == 201, r.text
    # slot appears reserved; another vehicle's auto-assignment skips it
    other = client.post("/api/parking/entries", headers=attendant, json={"plate": "OTHER9", "vehicle_type": "CAR"})
    assert other.json()["slot_id"] == slots[1]["id"]
    assert client.post("/api/parking/entries", headers=attendant,
                       json={"plate": "OTHER8", "vehicle_type": "CAR", "slot_id": slots[0]["id"]}).status_code == 409
    rec = client.post("/api/parking/entries", headers=attendant, json={"plate": "RES1"})
    assert rec.status_code == 201 and rec.json()["slot_id"] == slots[0]["id"]
    assert client.get("/api/reservations", headers=customer).json()[0]["status"] == "FULFILLED"


def test_customer_sees_only_own_history_and_violations(client, customer, attendant, admin, lot):
    client.post("/api/vehicles", headers=customer, json={"plate": "MINE1", "vehicle_type": "CAR"})
    mine = client.post("/api/parking/entries", headers=attendant, json={"plate": "MINE1"}).json()
    other = client.post("/api/parking/entries", headers=attendant, json={"plate": "NOTMINE", "vehicle_type": "CAR"}).json()
    ids = [r["id"] for r in client.get("/api/parking/records", headers=customer).json()]
    assert ids == [mine["id"]]
    assert client.get(f"/api/parking/records/{other['id']}", headers=customer).status_code == 404
    v = client.post("/api/violations", headers=attendant, json={
        "plate": "MINE1", "violation_type": "OVERSTAY", "fine_amount": 10, "notes": "x"})
    assert v.status_code == 201
    assert len(client.get("/api/violations", headers=customer).json()) == 1
    assert client.post(f"/api/violations/{v.json()['id']}/waive", headers=attendant, json={"notes": "n"}).status_code == 403
    assert client.post(f"/api/violations/{v.json()['id']}/waive", headers=admin, json={"notes": "ok"}).json()["status"] == "WAIVED"
    assert client.post(f"/api/violations/{v.json()['id']}/pay", headers=attendant).status_code == 409


def test_tariff_change_and_reports(client, admin, attendant, lot):
    r = client.put("/api/tariffs/CAR", headers=admin,
                   json={"first_hour_rate": 10, "additional_hour_rate": 2, "daily_max": 40})
    assert r.status_code == 200
    assert client.put("/api/tariffs/CAR", headers=admin,
                      json={"first_hour_rate": 10, "additional_hour_rate": 2, "daily_max": 5}).status_code == 422
    rec = client.post("/api/parking/entries", headers=attendant, json={"plate": "REP1", "vehicle_type": "CAR"}).json()
    done = client.post(f"/api/parking/records/{rec['id']}/exit", headers=attendant,
                       json={"payment": {"amount": 10, "method": "CASH"}}).json()
    assert done["fee_amount"] == 10.0
    today = datetime.now(timezone.utc).date().isoformat()
    rev = client.get(f"/api/reports/revenue?date_from={today}&date_to={today}", headers=admin).json()
    assert rev["total"] == 10.0
    occ = client.get(f"/api/reports/occupancy?date_from={today}&date_to={today}", headers=admin).json()
    assert occ["rows"][0]["entries"] == 1 and occ["rows"][0]["exits"] == 1
    csv = client.get(f"/api/reports/revenue?date_from={today}&date_to={today}&format=csv", headers=admin)
    assert csv.headers["content-type"].startswith("text/csv") and "CASH" in csv.text
    assert client.get(f"/api/reports/revenue?date_from={today}&date_to=2000-01-01", headers=admin).status_code == 422
