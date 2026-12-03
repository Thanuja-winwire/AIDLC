from decimal import Decimal

from app.models import Order, OrderStatusHistory, Service


def test_us7_ac1_two_kg_at_50_creates_placed_order_total_100(client, staff_headers, customer, wash, db):
    svc = db.get(Service, wash.id)
    svc.price = 50
    db.commit()
    r = client.post(
        "/api/orders",
        headers=staff_headers,
        json={"customer_id": customer.id, "items": [{"service_id": wash.id, "quantity": 2}]},
    )
    assert r.status_code == 201, r.text
    body = r.json()
    assert body["id"]
    assert body["status"] == "placed"
    assert Decimal(str(body["total"])) == Decimal("100")


def test_us7_ac1_create_order_computes_totals_and_history(client, staff_headers, customer, wash, db):
    r = client.post(
        "/api/orders",
        headers=staff_headers,
        json={"customer_id": customer.id, "items": [{"service_id": wash.id, "quantity": 3}]},
    )
    assert r.status_code == 201, r.text
    body = r.json()
    assert body["status"] == "placed"
    assert Decimal(str(body["total"])) == Decimal("7.50")
    assert Decimal(str(body["items"][0]["unit_price"])) == Decimal("2.50")
    assert len(body["history"]) == 1
    assert db.query(Order).count() == 1
    assert db.query(OrderStatusHistory).count() == 1


def test_us7_ac1_price_is_snapshotted(client, staff_headers, customer, wash, db):
    r = client.post(
        "/api/orders",
        headers=staff_headers,
        json={"customer_id": customer.id, "items": [{"service_id": wash.id, "quantity": 2}]},
    )
    assert r.status_code == 201
    svc = db.get(Service, wash.id)
    svc.price = 10
    db.commit()
    order = db.query(Order).one()
    assert Decimal(str(order.items[0].unit_price)) == Decimal("2.50")
    assert Decimal(str(order.total)) == Decimal("5.00")


def test_us7_ac1_optional_pickup_and_delivery_are_stored(client, staff_headers, customer, wash):
    r = client.post(
        "/api/orders",
        headers=staff_headers,
        json={
            "customer_id": customer.id,
            "items": [{"service_id": wash.id, "quantity": 1}],
            "pickup_date": "2030-01-01",
            "delivery_date": "2030-01-03",
        },
    )
    assert r.status_code == 201
    assert r.json()["pickup_date"] == "2030-01-01"
    assert r.json()["delivery_date"] == "2030-01-03"


def test_us7_ac2_no_items_is_400(client, staff_headers, customer):
    r = client.post(
        "/api/orders", headers=staff_headers, json={"customer_id": customer.id, "items": []}
    )
    assert r.status_code == 400


def test_us7_ac2_missing_customer_id_is_400(client, staff_headers, wash):
    r = client.post(
        "/api/orders",
        headers=staff_headers,
        json={"items": [{"service_id": wash.id, "quantity": 1}]},
    )
    assert r.status_code == 400


def test_us7_ac2_unknown_customer_is_400(client, staff_headers, wash):
    r = client.post(
        "/api/orders",
        headers=staff_headers,
        json={"customer_id": 999, "items": [{"service_id": wash.id, "quantity": 1}]},
    )
    assert r.status_code == 400


def test_us7_ac3_inactive_service_is_400(client, staff_headers, customer, inactive_service):
    r = client.post(
        "/api/orders",
        headers=staff_headers,
        json={"customer_id": customer.id, "items": [{"service_id": inactive_service.id, "quantity": 1}]},
    )
    assert r.status_code == 400


def test_us7_ac3_unknown_service_is_400(client, staff_headers, customer):
    r = client.post(
        "/api/orders",
        headers=staff_headers,
        json={"customer_id": customer.id, "items": [{"service_id": 999, "quantity": 1}]},
    )
    assert r.status_code == 400


def test_us7_requires_authentication(client, customer, wash):
    r = client.post(
        "/api/orders",
        json={"customer_id": customer.id, "items": [{"service_id": wash.id, "quantity": 1}]},
    )
    assert r.status_code == 401


def test_us7_customer_role_is_forbidden(client, customer_headers, customer, wash):
    r = client.post(
        "/api/orders",
        headers=customer_headers,
        json={"customer_id": customer.id, "items": [{"service_id": wash.id, "quantity": 1}]},
    )
    assert r.status_code == 403
