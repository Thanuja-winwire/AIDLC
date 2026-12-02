from datetime import timedelta

from app.models import ParkingSession, Reservation, utcnow


def _enter(client, headers, vehicle, slot):
    return client.post("/api/sessions/entry", headers=headers,
                       json={"vehicle_id": vehicle["id"], "slot_id": slot["id"]})


def _backdate(db, session_id, minutes):
    s = db.get(ParkingSession, session_id)
    s.entry_time = utcnow() - timedelta(minutes=minutes)
    db.commit()


def test_entry_marks_slot_occupied(client, attendant, car, setup_lot):
    slot = setup_lot["slots"]["A1"]
    r = _enter(client, attendant, car, slot)
    assert r.status_code == 201, r.text
    slots = client.get(f"/api/slots?area_id={setup_lot['area']['id']}", headers=attendant).json()
    assert {s["number"]: s["status"] for s in slots}["A1"] == "occupied"


def test_entry_conflicts(client, attendant, car, customer, setup_lot):
    assert _enter(client, attendant, car, setup_lot["slots"]["A1"]).status_code == 201
    assert _enter(client, attendant, car, setup_lot["slots"]["A2"]).status_code == 409
    v2 = client.post("/api/vehicles", headers=customer,
                     json={"plate_number": "CAR2", "vehicle_type": "car"}).json()
    assert _enter(client, attendant, v2, setup_lot["slots"]["A1"]).status_code == 409
    assert _enter(client, attendant, v2, setup_lot["slots"]["M1"]).status_code == 400


def test_customer_cannot_record_entry(client, customer, car, setup_lot):
    assert _enter(client, customer, car, setup_lot["slots"]["A1"]).status_code == 403


def test_reserved_entry_must_use_reserved_slot(client, attendant, customer, car, setup_lot, db):
    slot_a1, slot_a2 = setup_lot["slots"]["A1"], setup_lot["slots"]["A2"]
    start = utcnow() + timedelta(minutes=30)
    r = client.post("/api/reservations", headers=customer, json={
        "slot_id": slot_a1["id"], "vehicle_id": car["id"],
        "start_time": start.isoformat(), "end_time": (start + timedelta(hours=2)).isoformat()}).json()
    res = db.get(Reservation, r["id"])
    res.start_time = utcnow() - timedelta(minutes=5)
    db.commit()
    assert _enter(client, attendant, car, slot_a2).status_code == 409
    ok = _enter(client, attendant, car, slot_a1)
    assert ok.status_code == 201
    assert ok.json()["reservation_id"] == r["id"]
    assert client.get("/api/reservations", headers=customer).json()[0]["status"] == "completed"


def test_other_vehicle_blocked_from_reserved_slot(client, attendant, customer, car, setup_lot, db):
    slot = setup_lot["slots"]["A1"]
    start = utcnow() + timedelta(minutes=30)
    r = client.post("/api/reservations", headers=customer, json={
        "slot_id": slot["id"], "vehicle_id": car["id"],
        "start_time": start.isoformat(), "end_time": (start + timedelta(hours=2)).isoformat()}).json()
    res = db.get(Reservation, r["id"])
    res.start_time = utcnow() - timedelta(minutes=5)
    db.commit()
    v2 = client.post("/api/vehicles", headers=customer,
                     json={"plate_number": "CAR2", "vehicle_type": "car"}).json()
    assert _enter(client, attendant, v2, slot).status_code == 409


def test_fee_rounds_up_per_hour_with_minimum(client, attendant, car, setup_lot, db):
    # default car rate is 2.00. The "one hour" case is backdated just under 60 minutes because
    # the exit call runs slightly later; exactly 60 min would legitimately round up to 2 hours.
    for minutes, expected in ((5, "2.00"), (59.98, "2.00"), (61, "4.00"), (190, "8.00")):
        s = _enter(client, attendant, car, setup_lot["slots"]["A1"]).json()
        _backdate(db, s["id"], minutes)
        out = client.post(f"/api/sessions/{s['id']}/exit", headers=attendant)
        assert out.status_code == 200, out.text
        assert out.json()["fee_amount"] == expected
        assert out.json()["payment_status"] == "unpaid"
        client.post(f"/api/sessions/{s['id']}/payments", headers=attendant,
                    json={"amount": expected, "method": "cash"})


def test_exit_frees_slot_and_cannot_repeat(client, attendant, car, setup_lot):
    s = _enter(client, attendant, car, setup_lot["slots"]["A1"]).json()
    assert client.post(f"/api/sessions/{s['id']}/exit", headers=attendant).status_code == 200
    assert client.post(f"/api/sessions/{s['id']}/exit", headers=attendant).status_code == 409
    slots = client.get("/api/slots", headers=attendant).json()
    assert {x["number"]: x["status"] for x in slots}["A1"] == "available"


def test_payment_must_equal_fee_and_is_final(client, attendant, car, setup_lot):
    s = _enter(client, attendant, car, setup_lot["slots"]["A1"]).json()
    client.post(f"/api/sessions/{s['id']}/exit", headers=attendant)
    bad = client.post(f"/api/sessions/{s['id']}/payments", headers=attendant,
                      json={"amount": "1.00", "method": "cash"})
    assert bad.status_code == 400
    ok = client.post(f"/api/sessions/{s['id']}/payments", headers=attendant,
                     json={"amount": "2.00", "method": "card"})
    assert ok.status_code == 201
    again = client.post(f"/api/sessions/{s['id']}/payments", headers=attendant,
                        json={"amount": "2.00", "method": "card"})
    assert again.status_code == 409


def test_zero_rate_session_is_auto_paid(client, admin, attendant, car, setup_lot):
    assert client.put("/api/rates/car", headers=admin, json={"hourly_rate": "0"}).status_code == 200
    s = _enter(client, attendant, car, setup_lot["slots"]["A1"]).json()
    out = client.post(f"/api/sessions/{s['id']}/exit", headers=attendant).json()
    assert out["fee_amount"] == "0.00"
    assert out["payment_status"] == "paid"


def test_rate_admin_only(client, attendant, admin):
    assert client.put("/api/rates/car", headers=attendant, json={"hourly_rate": "3"}).status_code == 403
    r = client.put("/api/rates/car", headers=admin, json={"hourly_rate": "3.50"})
    assert r.json()["hourly_rate"] == "3.50"
    assert len(client.get("/api/rates", headers=attendant).json()) == 3


def test_customer_history_and_unpaid_filter(client, attendant, customer, car, setup_lot):
    s = _enter(client, attendant, car, setup_lot["slots"]["A1"]).json()
    client.post(f"/api/sessions/{s['id']}/exit", headers=attendant)
    unpaid = client.get("/api/sessions?unpaid=true", headers=customer).json()
    assert len(unpaid) == 1 and unpaid[0]["outstanding"] == "2.00"
    assert client.get(f"/api/sessions/{s['id']}", headers=customer).status_code == 200
