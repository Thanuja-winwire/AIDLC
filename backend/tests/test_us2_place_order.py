from datetime import date, timedelta

from app.models.order import DeliveryTask, OrderStatusHistory
from tests.conftest import auth, make_user

TOMORROW = date.today() + timedelta(days=1)
LATER = date.today() + timedelta(days=3)


def payload(services, **overrides):
    body = {
        "items": [
            {"service_id": services["shirt"].id, "quantity": "4"},
            {"service_id": services["kg"].id, "quantity": "2.5"},
        ],
        "pickup_date": TOMORROW.isoformat(),
        "pickup_window": "Morning",
        "delivery_date": LATER.isoformat(),
        "delivery_window": "Evening",
    }
    body.update(overrides)
    return body


def test_us2_ac1_creates_order_with_total_slots_and_tasks(client, db, customer, services):
    resp = client.post("/api/orders", json=payload(services), headers=auth(customer))
    assert resp.status_code == 201
    body = resp.json()
    assert body["status"] == "Placed"
    assert body["customer_id"] == customer.id
    assert float(body["total"]) == 18.00  # 4*2.50 + 2.5*3.20
    assert body["pickup_window"] == "Morning"
    assert body["delivery_date"] == LATER.isoformat()
    assert [float(i["unit_price"]) for i in body["items"]] == [2.50, 3.20]
    assert db.query(OrderStatusHistory).filter_by(order_id=body["id"], status="Placed").count() == 1
    tasks = db.query(DeliveryTask).filter_by(order_id=body["id"]).all()
    assert sorted(t.task_type for t in tasks) == ["delivery", "pickup"]
    assert all(t.assignee_id is None for t in tasks)


def test_us2_ac2_invalid_slots_rejected(client, customer, services):
    h = auth(customer)
    yesterday = (date.today() - timedelta(days=1)).isoformat()
    cases = [
        {"pickup_date": yesterday},
        {"pickup_window": "Night"},
        {"delivery_date": TOMORROW.isoformat(), "delivery_window": "Morning"},  # equal slot
        {"delivery_date": TOMORROW.isoformat(), "delivery_window": "Afternoon"},  # later window ok
    ]
    for overrides, expected in zip(cases, [400, 400, 400, 201]):
        resp = client.post("/api/orders", json=payload(services, **overrides), headers=h)
        assert resp.status_code == expected, overrides


def test_us2_ac2_delivery_before_pickup_rejected(client, customer, services):
    resp = client.post(
        "/api/orders",
        json=payload(services, pickup_date=LATER.isoformat(), delivery_date=TOMORROW.isoformat()),
        headers=auth(customer),
    )
    assert resp.status_code == 400


def test_us2_ac3_bad_items_rejected(client, customer, services):
    h = auth(customer)
    bad_items = [
        [],
        [{"service_id": services["inactive"].id, "quantity": "1"}],
        [{"service_id": 9999, "quantity": "1"}],
        [{"service_id": services["shirt"].id, "quantity": "0"}],
        [{"service_id": services["shirt"].id, "quantity": "1.5"}],
    ]
    for items in bad_items:
        resp = client.post("/api/orders", json=payload(services, items=items), headers=h)
        assert resp.status_code == 400, items


def test_fractional_quantity_allowed_for_kg_services(client, customer, services):
    items = [{"service_id": services["kg"].id, "quantity": "1.5"}]
    resp = client.post("/api/orders", json=payload(services, items=items), headers=auth(customer))
    assert resp.status_code == 201
    assert float(resp.json()["total"]) == 4.80


def test_only_customers_can_order(client, db, services):
    staff = make_user(db, "staff@example.com", role="staff")
    assert client.post("/api/orders", json=payload(services), headers=auth(staff)).status_code == 403
    assert client.post("/api/orders", json=payload(services)).status_code == 401


def test_customer_id_in_body_is_ignored(client, db, customer, services):
    other = make_user(db, "other@example.com")
    resp = client.post(
        "/api/orders",
        json=payload(services, customer_id=other.id),
        headers=auth(customer),
    )
    assert resp.status_code == 201
    assert resp.json()["customer_id"] == customer.id
