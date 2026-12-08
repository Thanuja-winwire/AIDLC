from datetime import date, timedelta

import pytest

from app.models.order import DeliveryTask, Order, OrderStatusHistory
from app.models.service import Service

TODAY = date.today()
PICKUP = TODAY + timedelta(days=1)
DELIVERY = TODAY + timedelta(days=3)


@pytest.fixture()
def staff_headers(make_user, auth):
    return auth(make_user("staff", email="staff@example.com"))


@pytest.fixture()
def service(db):
    svc = Service(name="Wash", description="", price=100, active=True)
    db.add(svc)
    db.commit()
    return svc


def _status(client, order, headers, new_status, note=None):
    return client.post(f"/api/orders/{order.id}/status", json={"status": new_status, "note": note}, headers=headers)


def _schedule_body(**over):
    body = {
        "pickup_date": PICKUP.isoformat(),
        "pickup_window": "Morning",
        "delivery_date": DELIVERY.isoformat(),
        "delivery_window": "Evening",
    }
    body.update(over)
    return body


def test_US5_AC1_status_change_records_history_with_staff_user(client, db, make_order, make_user, auth):
    staff = make_user("staff", email="s1@example.com")
    order = make_order()
    res = _status(client, order, auth(staff), "Picked Up", "Collected at door")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "Picked Up"
    rows = db.query(OrderStatusHistory).filter_by(order_id=order.id).all()
    assert len(rows) == 1
    assert rows[0].status == "Picked Up"
    assert rows[0].changed_by == staff.id
    assert rows[0].note == "Collected at door"
    assert body["history"][-1]["changed_by"] == staff.id


def test_US5_AC2_delivered_order_cannot_move_back(client, make_order, staff_headers):
    order = make_order(status="Delivered")
    res = _status(client, order, staff_headers, "In Process")
    assert res.status_code == 409


def test_US5_AC3_new_delivery_slot_saved_and_visible(client, db, make_order, staff_headers):
    order = make_order()
    new_day = TODAY + timedelta(days=5)
    res = client.put(
        f"/api/orders/{order.id}/schedule",
        json=_schedule_body(delivery_date=new_day.isoformat(), delivery_window="Afternoon"),
        headers=staff_headers,
    )
    assert res.status_code == 200
    assert res.json()["delivery_date"] == new_day.isoformat()
    assert res.json()["delivery_window"] == "Afternoon"
    db.refresh(order)
    assert order.delivery_date == new_day
    assert order.delivery_window == "Afternoon"


def test_full_forward_path_and_allowed_next(client, make_order, staff_headers):
    order = make_order()
    res = None
    for expected in ("Picked Up", "In Process", "Ready", "Out for Delivery", "Delivered"):
        res = _status(client, order, staff_headers, expected)
        assert res.status_code == 200
        assert res.json()["status"] == expected
    assert res.json()["allowed_next"] == []
    assert len(res.json()["history"]) == 5


def test_cancel_open_order_then_no_further_change(client, make_order, staff_headers):
    order = make_order()
    assert _status(client, order, staff_headers, "Cancelled").status_code == 200
    assert _status(client, order, staff_headers, "Picked Up").status_code == 409


def test_skipping_a_status_is_rejected(client, make_order, staff_headers):
    order = make_order()
    assert _status(client, order, staff_headers, "Delivered").status_code == 409


def test_status_change_requires_staff(client, make_order, customer_headers):
    order = make_order()
    assert _status(client, order, customer_headers, "Picked Up").status_code == 403


def test_status_change_unknown_order_is_404(client, staff_headers):
    res = client.post("/api/orders/9999/status", json={"status": "Picked Up"}, headers=staff_headers)
    assert res.status_code == 404


def test_reschedule_rejects_past_date_and_bad_window(client, make_order, staff_headers):
    order = make_order()
    past = (TODAY - timedelta(days=1)).isoformat()
    url = f"/api/orders/{order.id}/schedule"
    assert client.put(url, json=_schedule_body(pickup_date=past), headers=staff_headers).status_code == 400
    assert client.put(url, json=_schedule_body(pickup_window="Night"), headers=staff_headers).status_code == 400


def test_reschedule_rejects_delivery_before_pickup(client, make_order, staff_headers):
    order = make_order()
    body = _schedule_body(delivery_date=TODAY.isoformat(), pickup_date=DELIVERY.isoformat())
    assert client.put(f"/api/orders/{order.id}/schedule", json=body, headers=staff_headers).status_code == 400


def test_reschedule_cancelled_order_is_409(client, make_order, staff_headers):
    order = make_order(status="Cancelled")
    res = client.put(f"/api/orders/{order.id}/schedule", json=_schedule_body(), headers=staff_headers)
    assert res.status_code == 409


def test_pickup_slot_locked_after_pickup_done(client, db, make_order, staff_headers):
    order = make_order()
    order.pickup_date, order.pickup_window = PICKUP, "Morning"
    db.add(DeliveryTask(order_id=order.id, kind="pickup", is_completed=True))
    db.commit()
    url = f"/api/orders/{order.id}/schedule"
    assert client.put(url, json=_schedule_body(pickup_window="Evening"), headers=staff_headers).status_code == 409
    # The delivery slot alone can still change.
    assert client.put(url, json=_schedule_body(delivery_window="Morning"), headers=staff_headers).status_code == 200


def test_register_customer_success_and_duplicate(client, staff_headers):
    body = {"name": "Asha", "email": "asha@example.com", "password": "longenough1"}
    res = client.post("/api/manage/customers", json=body, headers=staff_headers)
    assert res.status_code == 201
    assert res.json()["email"] == "asha@example.com"
    assert "password" not in res.json()
    assert client.post("/api/manage/customers", json=body, headers=staff_headers).status_code == 409


def test_register_customer_validation(client, staff_headers):
    short = {"name": "Asha", "email": "a@example.com", "password": "short"}
    assert client.post("/api/manage/customers", json=short, headers=staff_headers).status_code == 400
    bad_email = {"name": "Asha", "email": "nope", "password": "longenough1"}
    assert client.post("/api/manage/customers", json=bad_email, headers=staff_headers).status_code == 400


def test_list_customers_search(client, make_user, staff_headers):
    make_user("customer", email="findme@example.com")
    make_user("staff", email="notacustomer@example.com")
    res = client.get("/api/manage/customers?search=findme", headers=staff_headers)
    assert res.status_code == 200
    assert [c["email"] for c in res.json()] == ["findme@example.com"]


def test_staff_creates_order_with_tasks_and_totals(client, db, make_user, service, staff_headers):
    customer = make_user("customer", email="c@example.com")
    body = {
        "customer_id": customer.id,
        "items": [{"service_id": service.id, "quantity": 2}, {"service_id": service.id, "quantity": 1}],
        "pickup_date": PICKUP.isoformat(),
        "pickup_window": "Morning",
        "delivery_date": DELIVERY.isoformat(),
        "delivery_window": "Afternoon",
        "notes": "Handle with care",
    }
    res = client.post("/api/manage/orders", json=body, headers=staff_headers)
    assert res.status_code == 201
    data = res.json()
    assert data["status"] == "Placed"
    assert data["total"] == 300
    assert data["history"][0]["status"] == "Placed"
    order = db.get(Order, data["id"])
    assert len(order.items) == 1 and order.items[0].quantity == 3
    kinds = sorted(t.kind for t in db.query(DeliveryTask).filter_by(order_id=order.id))
    assert kinds == ["delivery", "pickup"]


def test_staff_order_rejects_unknown_customer_and_inactive_service(client, db, make_user, service, staff_headers):
    customer = make_user("customer", email="c2@example.com")
    base = {
        "items": [{"service_id": service.id, "quantity": 1}],
        "pickup_date": PICKUP.isoformat(),
        "pickup_window": "Morning",
        "delivery_date": DELIVERY.isoformat(),
        "delivery_window": "Morning",
    }
    res = client.post("/api/manage/orders", json={**base, "customer_id": 9999}, headers=staff_headers)
    assert res.status_code == 404
    service.active = False
    db.commit()
    res = client.post("/api/manage/orders", json={**base, "customer_id": customer.id}, headers=staff_headers)
    assert res.status_code == 400


def test_staff_order_requires_staff_role(client, customer_headers):
    body = {
        "customer_id": 1,
        "items": [],
        "pickup_date": PICKUP.isoformat(),
        "pickup_window": "Morning",
        "delivery_date": DELIVERY.isoformat(),
        "delivery_window": "Morning",
    }
    assert client.post("/api/manage/orders", json=body, headers=customer_headers).status_code == 403
