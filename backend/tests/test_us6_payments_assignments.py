from app.models.order import DeliveryTask


def pay(client, headers, order_id, amount, method="cash", **extra):
    return client.post(f"/api/orders/{order_id}/payments", json={"amount": amount, "method": method, **extra}, headers=headers)


# US6-AC1: recording a partial payment shows Partially Paid
def test_partial_payment_sets_partially_paid(client, make_user, auth, make_order):
    staff, order = make_user("staff"), make_order(total=500)
    r = pay(client, auth(staff), order.id, 200, "upi", reference="TXN1")
    assert r.status_code == 201
    body = r.json()
    assert body["payment_status"] == "Partially Paid"
    assert body["amount_paid"] == 200 and body["balance"] == 300
    assert body["payment"]["method"] == "upi" and body["payment"]["recorded_by"] == staff.id


# US6-AC2: payments totalling the order total show Paid (overpayment allowed)
def test_full_payment_sets_paid(client, make_user, auth, make_order):
    staff, order = make_user("staff"), make_order(total=500)
    pay(client, auth(staff), order.id, 200)
    assert pay(client, auth(staff), order.id, 300).json()["payment_status"] == "Paid"
    over = pay(client, auth(staff), order.id, 50).json()
    assert over["payment_status"] == "Paid" and over["balance"] == 0


def test_payment_validation_and_permissions(client, make_user, auth, make_order):
    staff, customer, order = make_user("staff"), make_user("customer"), make_order()
    assert pay(client, auth(staff), order.id, 0).status_code == 422
    assert pay(client, auth(staff), order.id, -5).status_code == 422
    assert pay(client, auth(staff), order.id, 10, "cheque").status_code == 422
    assert pay(client, auth(customer), order.id, 10).status_code == 403
    assert client.post(f"/api/orders/{order.id}/payments", json={"amount": 10, "method": "cash"}).status_code == 401
    assert pay(client, auth(staff), 9999, 10).status_code == 404


def test_cancelled_order_rejects_payment(client, make_user, auth, make_order):
    assert pay(client, auth(make_user("admin")), make_order(status="Cancelled").id, 10).status_code == 409


def assign(client, headers, order_id, kind, partner_id):
    return client.put(f"/api/orders/{order_id}/assignments/{kind}", json={"partner_id": partner_id}, headers=headers)


# US6-AC3: assigning a partner records them on the task (list view belongs to US-10)
def test_assign_partner_to_pickup_and_delivery(client, db, make_user, auth, make_order):
    staff, partner, order = make_user("staff"), make_user("delivery_partner"), make_order()
    for kind in ("pickup", "delivery"):
        r = assign(client, auth(staff), order.id, kind, partner.id)
        assert r.status_code == 200
        assert r.json()["partner_id"] == partner.id and r.json()["kind"] == kind
    tasks = db.query(DeliveryTask).filter_by(order_id=order.id).all()
    assert {t.kind for t in tasks} == {"pickup", "delivery"}
    assert all(t.partner_id == partner.id for t in tasks)


def test_reassign_partner(client, db, make_user, auth, make_order):
    staff, p1, p2, order = make_user("staff"), make_user("delivery_partner"), make_user("delivery_partner"), make_order()
    assign(client, auth(staff), order.id, "pickup", p1.id)
    assert assign(client, auth(staff), order.id, "pickup", p2.id).json()["partner_id"] == p2.id
    assert db.query(DeliveryTask).filter_by(order_id=order.id, kind="pickup").count() == 1


def test_assignment_rules(client, db, make_user, auth, make_order):
    staff, customer = make_user("staff"), make_user("customer")
    inactive = make_user("delivery_partner", active=False)
    partner, order = make_user("delivery_partner"), make_order()
    assert assign(client, auth(staff), order.id, "pickup", customer.id).status_code == 400
    assert assign(client, auth(staff), order.id, "pickup", inactive.id).status_code == 400
    assert assign(client, auth(staff), order.id, "pickup", 9999).status_code == 400
    assert assign(client, auth(customer), order.id, "pickup", partner.id).status_code == 403
    assert assign(client, auth(staff), order.id, "return", partner.id).status_code == 422
    assert assign(client, auth(staff), 9999, "pickup", partner.id).status_code == 404
    assign(client, auth(staff), order.id, "pickup", partner.id)
    task = db.query(DeliveryTask).filter_by(order_id=order.id).one()
    task.is_completed = True
    db.commit()
    assert assign(client, auth(staff), order.id, "pickup", partner.id).status_code == 409


def test_cancelled_order_rejects_assignment(client, make_user, auth, make_order):
    staff, partner = make_user("staff"), make_user("delivery_partner")
    assert assign(client, auth(staff), make_order(status="Cancelled").id, "pickup", partner.id).status_code == 409
