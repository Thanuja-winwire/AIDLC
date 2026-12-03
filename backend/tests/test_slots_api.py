from app import models

SLOT = {"label": "Morning", "start_time": "09:00", "end_time": "11:00"}


def _make_order(db, slot_id):
    customer = models.Customer(name="Cust")
    db.add(customer)
    db.commit()
    order = models.Order(
        customer_id=customer.id, pickup_date="2030-01-01", pickup_slot_id=slot_id,
        delivery_date="2030-01-02", delivery_slot_id=slot_id,
    )
    db.add(order)
    db.commit()
    return order


def test_us3_ac1_added_slot_appears_in_active_list(client, admin_headers):
    res = client.post("/api/slots", json=SLOT, headers=admin_headers)
    assert res.status_code == 201
    assert res.json()["is_active"] is True
    listed = client.get("/api/slots?active_only=true", headers=admin_headers).json()
    assert [s["label"] for s in listed] == ["Morning"]


def test_us3_ac2_deactivated_slot_leaves_active_list(client, admin_headers):
    slot_id = client.post("/api/slots", json=SLOT, headers=admin_headers).json()["id"]
    res = client.patch(f"/api/slots/{slot_id}", json={"is_active": False}, headers=admin_headers)
    assert res.status_code == 200 and res.json()["is_active"] is False
    assert client.get("/api/slots?active_only=true", headers=admin_headers).json() == []
    assert len(client.get("/api/slots", headers=admin_headers).json()) == 1


def test_us3_ac3_existing_order_keeps_deactivated_slot(client, admin_headers, db_session):
    slot_id = client.post("/api/slots", json=SLOT, headers=admin_headers).json()["id"]
    order = _make_order(db_session, slot_id)
    client.patch(f"/api/slots/{slot_id}", json={"is_active": False}, headers=admin_headers)
    db_session.refresh(order)
    assert order.pickup_slot_id == slot_id and order.delivery_slot_id == slot_id


def test_end_time_must_be_after_start_time(client, admin_headers):
    bad = {"label": "Bad", "start_time": "11:00", "end_time": "09:00"}
    assert client.post("/api/slots", json=bad, headers=admin_headers).status_code == 422
    slot_id = client.post("/api/slots", json=SLOT, headers=admin_headers).json()["id"]
    res = client.patch(f"/api/slots/{slot_id}", json={"end_time": "08:00"}, headers=admin_headers)
    assert res.status_code == 422


def test_role_enforcement(client, staff_headers):
    assert client.post("/api/slots", json=SLOT).status_code == 401
    assert client.post("/api/slots", json=SLOT, headers=staff_headers).status_code == 403
    assert client.get("/api/slots", headers=staff_headers).status_code == 200


def test_patch_unknown_slot_is_404(client, admin_headers):
    assert client.patch("/api/slots/99", json={"label": "x"}, headers=admin_headers).status_code == 404
