from datetime import timedelta

from app.models import Reservation, ReservationStatus, utcnow


def _body(slot, vehicle, start_in=60, length=60):
    start = utcnow() + timedelta(minutes=start_in)
    return {
        "slot_id": slot["id"], "vehicle_id": vehicle["id"],
        "start_time": start.isoformat(), "end_time": (start + timedelta(minutes=length)).isoformat(),
    }


def test_customer_reserves_and_cancels(client, customer, car, setup_lot):
    r = client.post("/api/reservations", headers=customer, json=_body(setup_lot["slots"]["A1"], car))
    assert r.status_code == 201, r.text
    assert r.json()["status"] == "active"
    c = client.post(f"/api/reservations/{r.json()['id']}/cancel", headers=customer)
    assert c.status_code == 200
    assert c.json()["status"] == "cancelled"
    again = client.post(f"/api/reservations/{r.json()['id']}/cancel", headers=customer)
    assert again.status_code == 409


def test_slot_overlap_conflict(client, customer, car, setup_lot):
    slot = setup_lot["slots"]["A1"]
    assert client.post("/api/reservations", headers=customer, json=_body(slot, car)).status_code == 201
    v2 = client.post("/api/vehicles", headers=customer,
                     json={"plate_number": "CAR2", "vehicle_type": "car"}).json()
    r = client.post("/api/reservations", headers=customer, json=_body(slot, v2, start_in=90))
    assert r.status_code == 409


def test_vehicle_overlap_conflict(client, customer, car, setup_lot):
    assert client.post("/api/reservations", headers=customer,
                       json=_body(setup_lot["slots"]["A1"], car)).status_code == 201
    r = client.post("/api/reservations", headers=customer, json=_body(setup_lot["slots"]["A2"], car))
    assert r.status_code == 409


def test_type_mismatch_rejected(client, customer, car, setup_lot):
    r = client.post("/api/reservations", headers=customer, json=_body(setup_lot["slots"]["M1"], car))
    assert r.status_code == 400


def test_past_and_invalid_times_rejected(client, customer, car, setup_lot):
    slot = setup_lot["slots"]["A1"]
    assert client.post("/api/reservations", headers=customer,
                       json=_body(slot, car, start_in=-120)).status_code == 400
    assert client.post("/api/reservations", headers=customer,
                       json=_body(slot, car, length=-10)).status_code == 400


def test_customer_cannot_reserve_for_others_vehicle(client, attendant, customer, customer_id, setup_lot):
    v = client.post("/api/vehicles", headers=attendant, json={
        "plate_number": "OWN1", "vehicle_type": "car", "owner_id": customer_id}).json()
    client.post("/api/auth/register", json={"username": "eve", "password": "password1", "full_name": "E"})
    tok = client.post("/api/auth/login", json={"username": "eve", "password": "password1"}).json()
    h = {"Authorization": f"Bearer {tok['access_token']}"}
    r = client.post("/api/reservations", headers=h, json=_body(setup_lot["slots"]["A1"], v))
    assert r.status_code == 403


def test_staff_reserves_on_behalf(client, attendant, car, setup_lot):
    r = client.post("/api/reservations", headers=attendant, json=_body(setup_lot["slots"]["A1"], car))
    assert r.status_code == 201


def test_stale_reservation_expires(client, customer, car, setup_lot, db):
    r = client.post("/api/reservations", headers=customer, json=_body(setup_lot["slots"]["A1"], car)).json()
    res = db.get(Reservation, r["id"])
    res.start_time = utcnow() - timedelta(minutes=30)
    res.end_time = utcnow() + timedelta(minutes=30)
    db.commit()
    listed = client.get("/api/reservations", headers=customer).json()
    assert listed[0]["status"] == ReservationStatus.expired.value


def test_out_of_service_slot_rejected(client, admin, customer, car, setup_lot):
    slot = setup_lot["slots"]["A1"]
    client.patch(f"/api/slots/{slot['id']}", headers=admin, json={"out_of_service": True})
    assert client.post("/api/reservations", headers=customer, json=_body(slot, car)).status_code == 409
