"""Checks that the customer-side (US-1..4, 8, 9) and staff-side (US-5..7, 10) code work together."""


def test_service_catalog_exposes_unit_type_for_the_order_form(client, make_user, auth):
    admin = make_user("admin")
    created = client.post(
        "/api/services",
        json={"name": "Wash & fold", "price": "3.20", "unit_type": "kg"},
        headers=auth(admin),
    )
    assert created.status_code == 201 and created.json()["unit_type"] == "kg"

    listed = client.get("/api/services?active_only=true", headers=auth(make_user("customer")))
    assert [(s["name"], s["unit_type"]) for s in listed.json()] == [("Wash & fold", "kg")]


def test_customer_places_order_for_a_service_created_by_admin(client, make_user, auth):
    admin, customer = make_user("admin"), make_user("customer")
    shirt = client.post("/api/services", json={"name": "Shirt", "price": "2.50"}, headers=auth(admin)).json()
    assert shirt["unit_type"] == "item"

    res = client.post(
        "/api/orders",
        json={
            "items": [{"service_id": shirt["id"], "quantity": 2}],
            "pickup_date": "2099-01-01",
            "pickup_window": "Morning",
            "delivery_date": "2099-01-03",
            "delivery_window": "Morning",
        },
        headers=auth(customer),
    )
    assert res.status_code == 201, res.text
    assert float(res.json()["total"]) == 5.0
