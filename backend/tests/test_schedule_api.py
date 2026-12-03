from datetime import date, timedelta

import pytest

from app import models


@pytest.fixture()
def setup(db_session, make_headers):
    user, headers = make_headers("customer", email="cust16@example.com")
    cust = models.Customer(user_id=user.id, name="Cust")
    active = models.TimeSlot(label="Morning", start_time="09:00", end_time="11:00", is_active=True)
    inactive = models.TimeSlot(label="Night", start_time="20:00", end_time="22:00", is_active=False)
    db_session.add_all([cust, active, inactive])
    db_session.commit()
    return headers, active, inactive


def _body(slot_id, pickup=1, delivery=2, delivery_slot=None):
    t = date.today()
    return {
        "pickup_date": (t + timedelta(days=pickup)).isoformat(),
        "pickup_slot_id": slot_id,
        "delivery_date": (t + timedelta(days=delivery)).isoformat(),
        "delivery_slot_id": delivery_slot or slot_id,
    }


def test_us16_ac1_schedule_saved_on_order(client, db_session, setup):
    headers, active, _ = setup
    body = _body(active.id)
    res = client.post("/api/orders", json=body, headers=headers)
    assert res.status_code == 201
    order = db_session.get(models.Order, res.json()["id"])
    assert order.pickup_date == body["pickup_date"]
    assert order.pickup_slot_id == active.id
    assert order.delivery_date == body["delivery_date"]
    assert order.delivery_slot_id == active.id


def test_us16_ac2_past_or_reversed_dates_rejected(client, setup):
    headers, active, _ = setup
    past = client.post("/api/orders", json=_body(active.id, pickup=-1, delivery=1), headers=headers)
    assert past.status_code == 400
    assert "past" in past.json()["detail"]
    reversed_ = client.post("/api/orders", json=_body(active.id, pickup=3, delivery=2), headers=headers)
    assert reversed_.status_code == 400
    assert "before" in reversed_.json()["detail"]
    bad = _body(active.id)
    bad["pickup_date"] = "not-a-date"
    assert client.post("/api/orders", json=bad, headers=headers).status_code == 400


def test_us16_ac3_inactive_or_missing_slot_rejected(client, setup):
    headers, active, inactive = setup
    res = client.post("/api/orders", json=_body(inactive.id), headers=headers)
    assert res.status_code == 400
    assert "not available" in res.json()["detail"]
    res = client.post("/api/orders", json=_body(active.id, delivery_slot=9999), headers=headers)
    assert res.status_code == 400


def test_us16_same_day_allowed_and_access_rules(client, db_session, setup, make_headers):
    headers, active, _ = setup
    assert client.post("/api/orders", json=_body(active.id, 0, 0), headers=headers).status_code == 201
    assert client.post("/api/orders", json=_body(active.id)).status_code == 401
    _, partner = make_headers("delivery_partner")
    assert client.post("/api/orders", json=_body(active.id), headers=partner).status_code == 403


def test_us16_staff_needs_customer(client, db_session, setup, make_headers):
    _, active, _ = setup
    _, staff = make_headers("staff", email="s16@example.com")
    assert client.post("/api/orders", json=_body(active.id), headers=staff).status_code == 400
    cust = db_session.query(models.Customer).first()
    body = {**_body(active.id), "customer_id": cust.id}
    assert client.post("/api/orders", json=body, headers=staff).status_code == 201
