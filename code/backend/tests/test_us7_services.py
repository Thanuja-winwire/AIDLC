from decimal import Decimal

from app.models.order import Order, OrderItem
from app.models.user import User


def _create(client, headers, **kw):
    body = {"name": "Wash", "description": "Basic wash", "price": "12.50", **kw}
    return client.post("/api/services", json=body, headers=headers)


def test_us7_ac1_admin_creates_and_lists_active_service(client, admin_headers, customer_headers):
    r = _create(client, admin_headers)
    assert r.status_code == 201
    assert r.json()["active"] is True and Decimal(r.json()["price"]) == Decimal("12.50")
    listed = client.get("/api/services?active_only=true", headers=customer_headers)
    assert [s["name"] for s in listed.json()] == ["Wash"]


def test_us7_ac1_zero_price_allowed_negative_rejected(client, admin_headers):
    assert _create(client, admin_headers, price="0").status_code == 201
    assert _create(client, admin_headers, price="-1").status_code == 422
    assert _create(client, admin_headers, name="").status_code == 422


def test_us7_ac2_deactivate_hides_from_active_list(client, admin_headers, customer_headers):
    sid = _create(client, admin_headers).json()["id"]
    r = client.delete(f"/api/services/{sid}", headers=admin_headers)
    assert r.status_code == 200 and r.json()["active"] is False
    assert client.get("/api/services?active_only=true", headers=customer_headers).json() == []
    assert len(client.get("/api/services", headers=admin_headers).json()) == 1


def test_non_admin_cannot_write(client, admin_headers, customer_headers):
    sid = _create(client, admin_headers).json()["id"]
    assert _create(client, customer_headers).status_code == 403
    assert client.put(f"/api/services/{sid}", json={"price": "1"}, headers=customer_headers).status_code == 403
    assert client.delete(f"/api/services/{sid}", headers=customer_headers).status_code == 403
    assert client.get("/api/services").status_code == 401


def test_update_and_not_found(client, admin_headers):
    sid = _create(client, admin_headers).json()["id"]
    r = client.put(f"/api/services/{sid}", json={"name": "Deluxe", "price": "20"}, headers=admin_headers)
    assert r.json()["name"] == "Deluxe" and Decimal(r.json()["price"]) == Decimal("20")
    assert client.put("/api/services/999", json={"price": "1"}, headers=admin_headers).status_code == 404
    assert client.delete("/api/services/999", headers=admin_headers).status_code == 404


def test_us7_ac3_price_change_does_not_alter_existing_orders(client, db, admin_headers):
    sid = _create(client, admin_headers, price="10").json()["id"]
    cust = User(email="c@example.com", role="customer")
    db.add(cust)
    db.commit()
    order = Order(customer_id=cust.id, total=Decimal("20.00"))
    order.items.append(OrderItem(service_id=sid, quantity=2, unit_price=Decimal("10.00")))
    db.add(order)
    db.commit()

    r = client.put(f"/api/services/{sid}", json={"price": "99"}, headers=admin_headers)
    assert r.status_code == 200

    db.expire_all()
    saved = db.get(Order, order.id)
    assert saved.total == Decimal("20.00")
    assert saved.items[0].unit_price == Decimal("10.00")
