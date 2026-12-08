from datetime import date
from decimal import Decimal

from app.models.order import Order, OrderItem, OrderStatusHistory
from app.models.payment import Payment

from tests.conftest import auth


def seed_order(db, customer, status="Placed", total="100.00"):
    order = Order(
        customer_id=customer.id,
        created_by=customer.id,
        status=status,
        pickup_date=date(2030, 1, 1),
        pickup_window="09:00-11:00",
        delivery_date=date(2030, 1, 3),
        delivery_window="17:00-19:00",
        total=Decimal(total),
    )
    order.items.append(
        OrderItem(
            service_id=1,
            service_name="Wash & Fold",
            quantity=Decimal("2"),
            unit_price=Decimal("50"),
            line_total=Decimal("100"),
        )
    )
    order.history.append(OrderStatusHistory(status="Placed", changed_by=customer.id))
    db.add(order)
    db.commit()
    return order


def add_payment(db, order, amount, user):
    db.add(Payment(order_id=order.id, amount=Decimal(amount), method="cash", recorded_by=user.id))
    db.commit()


# US3-AC1: first customer with two orders lists only their own two
def test_us3_ac1_list_returns_only_own_two_orders(client, db, customer, other_customer):
    first = seed_order(db, customer)
    second = seed_order(db, customer)
    seed_order(db, other_customer)
    res = client.get("/api/orders", headers=auth(customer))
    assert res.status_code == 200
    ids = [o["id"] for o in res.json()]
    assert sorted(ids) == sorted([first.id, second.id])
    assert len(ids) == 2


# Order detail / access
def test_order_detail_shows_status_and_history(client, db, customer):
    order = seed_order(db, customer)
    res = client.get(f"/api/orders/{order.id}", headers=auth(customer))
    body = res.json()
    assert res.status_code == 200
    assert body["status"] == "Placed"
    assert [h["status"] for h in body["history"]] == ["Placed"]
    assert body["items"][0]["service_name"] == "Wash & Fold"


def test_other_customers_order_is_forbidden(client, db, customer, other_customer):
    order = seed_order(db, other_customer)
    assert client.get(f"/api/orders/{order.id}", headers=auth(customer)).status_code == 403


def test_missing_order_is_404_and_no_token_is_401(client, db, customer):
    assert client.get("/api/orders/999", headers=auth(customer)).status_code == 404
    assert client.get("/api/orders").status_code == 401


# US3-AC2: cancelling a Placed order makes it Cancelled
def test_us3_ac2_cancel_placed_order_becomes_cancelled(client, db, customer):
    order = seed_order(db, customer)
    res = client.post(f"/api/orders/{order.id}/cancel", headers=auth(customer))
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "Cancelled"
    assert body["history"][-1]["status"] == "Cancelled"
    detail = client.get(f"/api/orders/{order.id}", headers=auth(customer)).json()
    assert detail["status"] == "Cancelled"


# US3-AC3: cancelling an In Process order returns 409, status unchanged
def test_us3_ac3_cancel_in_process_order_is_409_and_unchanged(client, db, customer):
    order = seed_order(db, customer, status="In Process")
    res = client.post(f"/api/orders/{order.id}/cancel", headers=auth(customer))
    assert res.status_code == 409
    detail = client.get(f"/api/orders/{order.id}", headers=auth(customer)).json()
    assert detail["status"] == "In Process"


def test_cannot_cancel_after_pickup(client, db, customer):
    order = seed_order(db, customer, status="Picked Up")
    res = client.post(f"/api/orders/{order.id}/cancel", headers=auth(customer))
    assert res.status_code == 409


def test_cannot_cancel_delivered_or_cancelled(client, db, customer):
    for status in ("Delivered", "Cancelled"):
        order = seed_order(db, customer, status=status)
        res = client.post(f"/api/orders/{order.id}/cancel", headers=auth(customer))
        assert res.status_code == 409


def test_cannot_cancel_other_customers_order(client, db, customer, other_customer):
    order = seed_order(db, other_customer)
    assert client.post(f"/api/orders/{order.id}/cancel", headers=auth(customer)).status_code == 403


# Payments (FR6)
def test_payments_unpaid(client, db, customer):
    order = seed_order(db, customer)
    body = client.get(f"/api/orders/{order.id}/payments", headers=auth(customer)).json()
    assert body["state"] == "Unpaid"
    assert Decimal(body["balance"]) == Decimal("100")
    assert body["payments"] == []


def test_payments_partial_then_paid(client, db, customer):
    order = seed_order(db, customer)
    add_payment(db, order, "40.00", customer)
    body = client.get(f"/api/orders/{order.id}/payments", headers=auth(customer)).json()
    assert body["state"] == "Partial"
    assert Decimal(body["balance"]) == Decimal("60")
    add_payment(db, order, "60.00", customer)
    body = client.get(f"/api/orders/{order.id}/payments", headers=auth(customer)).json()
    assert body["state"] == "Paid"
    assert len(body["payments"]) == 2
    detail = client.get(f"/api/orders/{order.id}", headers=auth(customer)).json()
    assert detail["payment_state"] == "Paid"


def test_payments_of_other_customer_forbidden(client, db, customer, other_customer):
    order = seed_order(db, other_customer)
    res = client.get(f"/api/orders/{order.id}/payments", headers=auth(customer))
    assert res.status_code == 403
