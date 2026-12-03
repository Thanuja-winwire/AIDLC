def test_US8_AC1_valid_move_saves_history_with_user_and_time(client, staff_headers, make_order):
    order = make_order("placed")
    r = client.post(f"/api/orders/{order.id}/status", json={"status": "picked_up"}, headers=staff_headers)
    assert r.status_code == 200
    body = r.json()
    assert body["status"] == "picked_up"
    last = body["history"][-1]
    assert last["status"] == "picked_up"
    assert last["changed_by_name"] == "Staff"
    assert last["changed_at"]


def test_US8_AC2_skipping_a_step_returns_400(client, staff_headers, make_order):
    order = make_order("placed")
    r = client.post(f"/api/orders/{order.id}/status", json={"status": "delivered"}, headers=staff_headers)
    assert r.status_code == 400
    assert "placed" in r.json()["detail"]


def test_US8_AC3_cancel_at_processing_returns_400(client, staff_headers, make_order):
    order = make_order("processing")
    r = client.post(f"/api/orders/{order.id}/status", json={"status": "cancelled"}, headers=staff_headers)
    assert r.status_code == 400


def test_US8_cancel_before_processing_allowed(client, staff_headers, make_order):
    order = make_order("placed")
    r = client.post(f"/api/orders/{order.id}/status", json={"status": "cancelled"}, headers=staff_headers)
    assert r.status_code == 200
    assert r.json()["status"] == "cancelled"


def test_US8_unknown_order_returns_404(client, staff_headers):
    r = client.post("/api/orders/999/status", json={"status": "picked_up"}, headers=staff_headers)
    assert r.status_code == 404


def test_US8_requires_staff_role(client, customer_headers, make_order):
    order = make_order("placed")
    url = f"/api/orders/{order.id}/status"
    assert client.post(url, json={"status": "picked_up"}, headers=customer_headers).status_code == 403
    assert client.post(url, json={"status": "picked_up"}).status_code == 401
