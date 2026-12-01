from datetime import datetime, timedelta


def _vehicle(client, customer, plate="CAR111"):
    r = client.post("/api/vehicles", headers=customer, json={"plate": plate, "vehicle_type": "CAR"})
    assert r.status_code == 201, r.text
    return r.json()


def _iso(dt):
    return dt.isoformat()


def test_entry_exit_fee_and_payment(client, attendant, lot):
    _, slots = lot
    r = client.post("/api/parking/entry", headers=attendant, json={"plate": "ab-123", "vehicle_type": "CAR"})
    assert r.status_code == 201, r.text
    rec = r.json()
    assert rec["plate"] == "AB123" and rec["status"] == "ACTIVE"

    # Same vehicle cannot enter twice
    dup = client.post("/api/parking/entry", headers=attendant, json={"plate": "AB123"})
    assert dup.status_code == 409

    # Unpaid exit requires confirmation
    need = client.post(f"/api/parking/{rec['id']}/exit", headers=attendant, json={})
    assert need.status_code == 409 and need.json()["code"] == "UNPAID_BALANCE"

    done = client.post(f"/api/parking/{rec['id']}/exit", headers=attendant, json={"confirm_unpaid": True})
    assert done.status_code == 200, done.text
    body = done.json()
    assert body["status"] == "COMPLETED" and body["fee_amount"] == "3.00" and body["balance"] == "3.00"

    # Collect balance later; overpayment rejected
    assert client.post(f"/api/parking/{rec['id']}/payments", headers=attendant, json={"amount": "5.00", "method": "CASH"}).status_code == 422
    paid = client.post(f"/api/parking/{rec['id']}/payments", headers=attendant, json={"amount": "3.00", "method": "CARD"})
    assert paid.status_code == 201
    assert client.get(f"/api/parking/records/{rec['id']}", headers=attendant).json()["balance"] == "0.00"

    # Slot freed
    av = client.get("/api/availability", headers=attendant).json()[0]
    assert av["available"] == 2


def test_exit_with_payment_no_confirmation_needed(client, attendant, lot):
    rec = client.post("/api/parking/entry", headers=attendant, json={"plate": "PAY1", "vehicle_type": "CAR"}).json()
    r = client.post(
        f"/api/parking/{rec['id']}/exit",
        headers=attendant,
        json={"payment_amount": "3.00", "payment_method": "CASH"},
    )
    assert r.status_code == 200 and r.json()["balance"] == "0.00"
    assert client.post(f"/api/parking/{rec['id']}/exit", headers=attendant, json={}).status_code == 409


def test_no_free_slot_conflict(client, attendant, lot):
    for p in ("ONE1", "TWO2"):
        assert client.post("/api/parking/entry", headers=attendant, json={"plate": p, "vehicle_type": "CAR"}).status_code == 201
    assert client.post("/api/parking/entry", headers=attendant, json={"plate": "THR3", "vehicle_type": "CAR"}).status_code == 409


def test_occupied_slot_cannot_be_reused(client, attendant, lot):
    _, slots = lot
    assert client.post("/api/parking/entry", headers=attendant, json={"plate": "AAA1", "vehicle_type": "CAR", "slot_id": slots[0]}).status_code == 201
    assert client.post("/api/parking/entry", headers=attendant, json={"plate": "BBB2", "vehicle_type": "CAR", "slot_id": slots[0]}).status_code == 409


def test_reservation_create_conflict_cancel(client, customer, lot):
    _, slots = lot
    veh = _vehicle(client, customer)
    start = datetime.utcnow() + timedelta(hours=2)
    payload = {"vehicle_id": veh["id"], "slot_id": slots[0], "start_time": _iso(start), "end_time": _iso(start + timedelta(hours=2))}
    r = client.post("/api/reservations", headers=customer, json=payload)
    assert r.status_code == 201, r.text

    # Overlap on the same slot is a conflict (double-booking prevented)
    other = client.post("/api/auth/register", json={"email": "c2@example.com", "password": "Customer123", "full_name": "C2"})
    assert other.status_code == 201
    tok = client.post("/api/auth/login", json={"email": "c2@example.com", "password": "Customer123"}).json()["access_token"]
    c2 = {"Authorization": f"Bearer {tok}"}
    v2 = _vehicle(client, c2, "CAR222")
    clash = client.post("/api/reservations", headers=c2, json={**payload, "vehicle_id": v2["id"]})
    assert clash.status_code == 409

    # Customer cannot see or cancel another's reservation
    assert client.post(f"/api/reservations/{r.json()['id']}/cancel", headers=c2).status_code == 404
    assert client.get("/api/reservations", headers=c2).json() == []

    assert client.post(f"/api/reservations/{r.json()['id']}/cancel", headers=customer).status_code == 200
    assert client.post(f"/api/reservations/{r.json()['id']}/cancel", headers=customer).status_code == 409
    # Now free again
    assert client.post("/api/reservations", headers=c2, json={**payload, "vehicle_id": v2["id"]}).status_code == 201


def test_reservation_validation(client, customer, lot):
    _, slots = lot
    veh = _vehicle(client, customer)
    now = datetime.utcnow()
    base = {"vehicle_id": veh["id"], "slot_id": slots[0]}
    past = client.post("/api/reservations", headers=customer, json={**base, "start_time": _iso(now - timedelta(hours=3)), "end_time": _iso(now + timedelta(hours=1))})
    assert past.status_code == 422
    long = client.post("/api/reservations", headers=customer, json={**base, "start_time": _iso(now + timedelta(hours=1)), "end_time": _iso(now + timedelta(hours=30))})
    assert long.status_code == 422
    reversed_ = client.post("/api/reservations", headers=customer, json={**base, "start_time": _iso(now + timedelta(hours=3)), "end_time": _iso(now + timedelta(hours=2))})
    assert reversed_.status_code == 422


def test_reservation_honored_at_entry(client, attendant, customer, lot):
    _, slots = lot
    veh = _vehicle(client, customer, "RES999")
    now = datetime.utcnow() + timedelta(minutes=5)
    res = client.post("/api/reservations", headers=customer, json={"vehicle_id": veh["id"], "slot_id": slots[1], "start_time": _iso(now), "end_time": _iso(now + timedelta(hours=2))})
    assert res.status_code == 201, res.text

    # Another vehicle cannot take the reserved slot
    assert client.post("/api/parking/entry", headers=attendant, json={"plate": "WALK1", "vehicle_type": "CAR", "slot_id": slots[1]}).status_code == 409

    entry = client.post("/api/parking/entry", headers=attendant, json={"plate": "RES999"})
    assert entry.status_code == 201, entry.text
    assert entry.json()["slot_id"] == slots[1] and entry.json()["reservation_id"] == res.json()["id"]
    assert client.get("/api/reservations", headers=customer).json()[0]["status"] == "FULFILLED"


def test_customer_data_isolation(client, attendant, customer, lot):
    veh = _vehicle(client, customer, "MINE1")
    rec = client.post("/api/parking/entry", headers=attendant, json={"plate": "MINE1"}).json()
    assert client.get(f"/api/parking/records/{rec['id']}", headers=customer).status_code == 200

    client.post("/api/auth/register", json={"email": "o@example.com", "password": "Customer123", "full_name": "O"})
    tok = client.post("/api/auth/login", json={"email": "o@example.com", "password": "Customer123"}).json()["access_token"]
    other = {"Authorization": f"Bearer {tok}"}
    assert client.get(f"/api/parking/records/{rec['id']}", headers=other).status_code == 404
    assert client.get("/api/vehicles", headers=other).json() == []
    assert veh["plate"] == "MINE1"


def test_violation_flow(client, admin, attendant, customer, lot):
    _vehicle(client, customer, "VIO1")
    v = client.post("/api/violations", headers=attendant, json={"plate": "vio1", "violation_type": "OVERSTAY", "fine_amount": "25.00"})
    assert v.status_code == 201, v.text
    vid = v.json()["id"]
    assert len(client.get("/api/violations", headers=customer).json()) == 1
    # Attendant cannot waive; admin needs note
    assert client.post(f"/api/violations/{vid}/status", headers=attendant, json={"status": "WAIVED", "notes": "x"}).status_code == 403
    assert client.post(f"/api/violations/{vid}/status", headers=admin, json={"status": "WAIVED"}).status_code == 422
    assert client.post(f"/api/violations/{vid}/status", headers=admin, json={"status": "WAIVED", "notes": "Error"}).status_code == 200
    assert client.post(f"/api/violations/{vid}/status", headers=admin, json={"status": "PAID"}).status_code == 409


def test_tariff_change_audited_and_reports(client, admin, attendant, lot):
    r = client.put("/api/tariffs", headers=admin, json={"vehicle_type": "CAR", "first_hour_rate": "4.00", "additional_hour_rate": "2.00", "daily_max": "20.00"})
    assert r.status_code == 200
    assert client.put("/api/tariffs", headers=admin, json={"vehicle_type": "CAR", "first_hour_rate": "30.00", "additional_hour_rate": "2.00", "daily_max": "20.00"}).status_code == 422
    rec = client.post("/api/parking/entry", headers=attendant, json={"plate": "REP1", "vehicle_type": "CAR"}).json()
    done = client.post(f"/api/parking/{rec['id']}/exit", headers=attendant, json={"payment_amount": "4.00", "payment_method": "CASH"})
    assert done.json()["fee_amount"] == "4.00"

    actions = [a["action"] for a in client.get("/api/audit", headers=admin).json()]
    assert "TARIFF_CHANGE" in actions and "ENTRY" in actions and "EXIT" in actions and "PAYMENT" in actions

    assert client.get("/api/reports/occupancy", headers=admin).status_code == 200
    assert client.get("/api/reports/revenue", headers=admin).status_code == 200
    csv = client.get("/api/reports/traffic?format=csv", headers=admin)
    assert csv.status_code == 200 and csv.headers["content-type"].startswith("text/csv")
    assert client.get("/api/reports/traffic?from=2025-01-10&to=2025-01-01", headers=admin).status_code == 422
    assert client.get("/api/reports/traffic?from=2023-01-01&to=2025-01-01", headers=admin).status_code == 422


def test_area_capacity_and_slot_rules(client, admin):
    area = client.post("/api/areas", headers=admin, json={"name": "Small", "capacity": 1}).json()
    assert client.post(f"/api/areas/{area['id']}/slots", headers=admin, json={"number": "1"}).status_code == 201
    assert client.post(f"/api/areas/{area['id']}/slots", headers=admin, json={"number": "2"}).status_code == 409
    assert client.post("/api/areas", headers=admin, json={"name": "Small", "capacity": 1}).status_code == 409
