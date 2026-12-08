from app.models.order import DeliveryTask, Order


def _task(db, order, partner, kind="pickup", completed=False):
    task = DeliveryTask(order_id=order.id, kind=kind, partner_id=partner.id if partner else None, is_completed=completed)
    db.add(task)
    db.commit()
    return task


def test_us10_ac1_partner_lists_only_own_tasks(client, db, make_user, make_order, auth):
    first = make_user("delivery_partner")
    second = make_user("delivery_partner")
    mine = _task(db, make_order(), first)
    _task(db, make_order(), second)

    res = client.get("/api/deliveries/my", headers=auth(first))

    assert res.status_code == 200
    body = res.json()
    assert [t["id"] for t in body] == [mine.id]
    assert body[0]["customer_name"] == "customer user"
    assert body[0]["kind"] == "pickup"


def test_us10_ac1_task_list_includes_contact_and_slot(client, db, make_user, auth):
    partner = make_user("delivery_partner")
    customer = make_user("customer")
    customer.phone, customer.address = "555-0100", "12 Main St"
    order = Order(customer_id=customer.id, delivery_window="10:00-12:00")
    db.add(order)
    db.commit()
    _task(db, order, partner, kind="delivery")

    body = client.get("/api/deliveries/my", headers=auth(partner)).json()

    assert body[0]["customer_phone"] == "555-0100"
    assert body[0]["customer_address"] == "12 Main St"
    assert body[0]["slot_window"] == "10:00-12:00"


def test_us10_ac1_non_partner_cannot_list(client, make_user, auth):
    customer = make_user("customer")
    assert client.get("/api/deliveries/my", headers=auth(customer)).status_code == 403
    assert client.get("/api/deliveries/my").status_code == 401


def test_us10_ac2_completing_pickup_sets_order_picked_up(client, db, make_user, make_order, auth):
    partner = make_user("delivery_partner")
    order = make_order()
    task = _task(db, order, partner, "pickup")

    res = client.post(f"/api/deliveries/{task.id}/complete", headers=auth(partner))

    assert res.status_code == 200
    assert res.json()["is_completed"] is True
    assert res.json()["order_status"] == "Picked Up"
    db.refresh(order)
    assert order.status == "Picked Up"


def test_us10_ac2_completing_delivery_sets_order_delivered(client, db, make_user, make_order, auth):
    partner = make_user("delivery_partner")
    order = make_order(status="Out for Delivery")
    task = _task(db, order, partner, "delivery")

    res = client.post(f"/api/deliveries/{task.id}/complete", headers=auth(partner))

    assert res.status_code == 200
    db.refresh(order)
    assert order.status == "Delivered"


def test_us10_ac2_completing_twice_returns_409(client, db, make_user, make_order, auth):
    partner = make_user("delivery_partner")
    task = _task(db, make_order(), partner)
    client.post(f"/api/deliveries/{task.id}/complete", headers=auth(partner))

    assert client.post(f"/api/deliveries/{task.id}/complete", headers=auth(partner)).status_code == 409


def test_us10_ac2_unknown_task_returns_404(client, make_user, auth):
    partner = make_user("delivery_partner")
    assert client.post("/api/deliveries/999/complete", headers=auth(partner)).status_code == 404


def test_us10_ac3_cannot_complete_another_partners_task(client, db, make_user, make_order, auth):
    owner = make_user("delivery_partner")
    other = make_user("delivery_partner")
    order = make_order()
    task = _task(db, order, owner)

    res = client.post(f"/api/deliveries/{task.id}/complete", headers=auth(other))

    assert res.status_code == 403
    db.refresh(task)
    db.refresh(order)
    assert task.is_completed is False
    assert order.status == "Placed"
