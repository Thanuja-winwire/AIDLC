from decimal import Decimal

from app.models import Order, OrderItem


def _create(client, headers, **overrides):
    body = {"name": "Wash", "unit": "kg", "price": "50"}
    body.update(overrides)
    return client.post("/api/services", json=body, headers=headers)


# US2-AC1: name "Wash", unit "kg", price 50 -> appears in catalog
def test_US2_AC1_created_service_appears_in_catalog(client, admin_headers):
    res = _create(client, admin_headers)
    assert res.status_code == 201
    created = res.json()
    assert created["name"] == "Wash"
    assert created["unit"] == "kg"
    assert Decimal(str(created["price"])) == Decimal("50")
    assert created["active"] is True

    listing = client.get("/api/services", headers=admin_headers)
    assert listing.status_code == 200
    assert [s["id"] for s in listing.json()] == [created["id"]]


def test_US2_AC1_admin_can_edit_service(client, admin_headers):
    sid = _create(client, admin_headers).json()["id"]
    res = client.patch(
        f"/api/services/{sid}", json={"name": "Wash & Fold", "price": "60", "unit": "item"}, headers=admin_headers
    )
    assert res.status_code == 200
    body = res.json()
    assert body["name"] == "Wash & Fold"
    assert body["unit"] == "item"
    assert Decimal(str(body["price"])) == Decimal("60")


def test_US2_AC1_non_admin_cannot_write(client, staff_headers, customer_headers, admin_headers):
    sid = _create(client, admin_headers).json()["id"]
    for headers in (staff_headers, customer_headers):
        assert _create(client, headers).status_code == 403
        assert client.patch(f"/api/services/{sid}", json={"price": "70"}, headers=headers).status_code == 403


def test_US2_AC1_requires_authentication(client):
    assert client.get("/api/services").status_code == 401
    assert client.post("/api/services", json={"name": "Wash", "price": "50"}).status_code == 401


def test_US2_AC1_update_unknown_service_returns_404(client, admin_headers):
    assert client.patch("/api/services/999", json={"price": "10"}, headers=admin_headers).status_code == 404


# US2-AC2: changing a price leaves an existing order's total unchanged
def test_US2_AC2_price_change_does_not_alter_existing_order(client, admin_headers, db):
    sid = _create(client, admin_headers, price="50").json()["id"]
    order = Order(customer_id=3, items=[OrderItem(service_id=sid, quantity=2, unit_price=Decimal("50"))])
    db.add(order)
    db.commit()
    order_id = order.id

    res = client.patch(f"/api/services/{sid}", json={"price": "80"}, headers=admin_headers)
    assert res.status_code == 200
    assert Decimal(str(res.json()["price"])) == Decimal("80")

    db.expire_all()
    saved = db.get(Order, order_id)
    assert sum(i.unit_price * i.quantity for i in saved.items) == Decimal("100")


# US2-AC3: price of -5 or empty -> 400
def test_US2_AC3_negative_price_rejected_on_create(client, admin_headers):
    assert _create(client, admin_headers, price="-5").status_code == 400


def test_US2_AC3_zero_price_rejected_on_create(client, admin_headers):
    assert _create(client, admin_headers, price="0").status_code == 400


def test_US2_AC3_missing_price_rejected_on_create(client, admin_headers):
    res = client.post("/api/services", json={"name": "Wash", "unit": "kg"}, headers=admin_headers)
    assert res.status_code == 400


def test_US2_AC3_null_price_rejected_on_create(client, admin_headers):
    assert _create(client, admin_headers, price=None).status_code == 400


def test_US2_AC3_invalid_price_rejected_on_update(client, admin_headers):
    sid = _create(client, admin_headers).json()["id"]
    assert client.patch(f"/api/services/{sid}", json={"price": "-5"}, headers=admin_headers).status_code == 400
    assert client.patch(f"/api/services/{sid}", json={"price": None}, headers=admin_headers).status_code == 400
    current = client.get("/api/services", headers=admin_headers).json()[0]
    assert Decimal(str(current["price"])) == Decimal("50")


# US2-AC4: inactive service is not returned in the selectable list
def test_US2_AC4_inactive_service_hidden_from_selectable_list(client, admin_headers, customer_headers):
    active_id = _create(client, admin_headers, name="Iron", price="10").json()["id"]
    inactive_id = _create(client, admin_headers, name="Dry clean", price="90", active=False).json()["id"]

    selectable = client.get("/api/services", params={"active_only": True}, headers=customer_headers)
    assert selectable.status_code == 200
    assert [s["id"] for s in selectable.json()] == [active_id]

    everything = client.get("/api/services", headers=admin_headers).json()
    assert {s["id"] for s in everything} == {active_id, inactive_id}


def test_US2_AC4_deactivating_removes_service_from_selectable_list(client, admin_headers, customer_headers):
    sid = _create(client, admin_headers).json()["id"]
    assert client.patch(f"/api/services/{sid}", json={"active": False}, headers=admin_headers).status_code == 200
    selectable = client.get("/api/services", params={"active_only": True}, headers=customer_headers)
    assert selectable.json() == []
