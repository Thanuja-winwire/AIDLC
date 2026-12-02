from datetime import timedelta

from app.models import utcnow


def _violation(client, headers, vehicle, fine="10.00"):
    return client.post("/api/violations", headers=headers, json={
        "vehicle_id": vehicle["id"], "type": "overstay", "notes": "n", "fine_amount": fine})


def test_log_and_pay_violation(client, attendant, car):
    v = _violation(client, attendant, car)
    assert v.status_code == 201
    vid = v.json()["id"]
    bad = client.post(f"/api/violations/{vid}/payments", headers=attendant,
                      json={"amount": "5.00", "method": "cash"})
    assert bad.status_code == 400
    ok = client.post(f"/api/violations/{vid}/payments", headers=attendant,
                     json={"amount": "10.00", "method": "cash"})
    assert ok.status_code == 201
    listed = client.get("/api/violations?status=paid", headers=attendant).json()
    assert len(listed) == 1
    assert client.post(f"/api/violations/{vid}/waive", headers=attendant).status_code == 403


def test_waive_admin_only_and_final(client, admin, attendant, car):
    vid = _violation(client, attendant, car).json()["id"]
    assert client.post(f"/api/violations/{vid}/waive", headers=admin).json()["status"] == "waived"
    again = client.post(f"/api/violations/{vid}/payments", headers=attendant,
                        json={"amount": "10.00", "method": "cash"})
    assert again.status_code == 409


def test_customer_sees_only_own_violations_and_cannot_log(client, attendant, customer, car):
    _violation(client, attendant, car)
    assert len(client.get("/api/violations", headers=customer).json()) == 1
    assert _violation(client, customer, car).status_code == 403
    client.post("/api/auth/register", json={"username": "zed", "password": "password1", "full_name": "Z"})
    tok = client.post("/api/auth/login", json={"username": "zed", "password": "password1"}).json()
    h = {"Authorization": f"Bearer {tok['access_token']}"}
    assert client.get("/api/violations", headers=h).json() == []


def test_unknown_vehicle_violation_404(client, attendant):
    assert _violation(client, attendant, {"id": 9999}).status_code == 404


def test_occupancy_report(client, admin, attendant, car, setup_lot):
    client.patch(f"/api/slots/{setup_lot['slots']['A2']['id']}", headers=admin, json={"out_of_service": True})
    client.post("/api/sessions/entry", headers=attendant,
                json={"vehicle_id": car["id"], "slot_id": setup_lot["slots"]["A1"]["id"]})
    rows = client.get("/api/reports/occupancy", headers=attendant).json()
    row = next(r for r in rows if r["area_id"] == setup_lot["area"]["id"])
    assert (row["total"], row["occupied"], row["out_of_service"], row["available"]) == (3, 1, 1, 1)
    assert row["occupancy_pct"] == 50.0


def test_occupancy_forbidden_for_customer(client, customer):
    assert client.get("/api/reports/occupancy", headers=customer).status_code == 403


def test_range_report_totals(client, admin, attendant, car, setup_lot):
    s = client.post("/api/sessions/entry", headers=attendant, json={
        "vehicle_id": car["id"], "slot_id": setup_lot["slots"]["A1"]["id"]}).json()
    client.post(f"/api/sessions/{s['id']}/exit", headers=attendant)
    client.post(f"/api/sessions/{s['id']}/payments", headers=attendant,
                json={"amount": "2.00", "method": "cash"})
    vid = _violation(client, attendant, car, "7.50").json()["id"]
    client.post(f"/api/violations/{vid}/payments", headers=attendant,
                json={"amount": "7.50", "method": "card"})
    now = utcnow()
    params = {"date_from": (now - timedelta(hours=1)).isoformat(),
              "date_to": (now + timedelta(hours=1)).isoformat()}
    rows = client.get("/api/reports/range", headers=admin, params=params).json()
    row = next(r for r in rows if r["area_id"] == setup_lot["area"]["id"])
    assert row["entries"] == 1 and row["exits"] == 1
    assert row["fee_revenue"] == "2.00" and row["fine_revenue"] == "7.50"
    assert row["violations"] == 1


def test_range_report_admin_only(client, attendant):
    params = {"date_from": "2024-01-01T00:00:00", "date_to": "2024-01-02T00:00:00"}
    assert client.get("/api/reports/range", headers=attendant, params=params).status_code == 403
