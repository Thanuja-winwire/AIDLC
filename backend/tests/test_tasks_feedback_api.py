from app.models import Customer, Feedback, Order


def _seed_feedback(db):
    customer = Customer(name="Asha Rao", email="asha@example.com", phone="1", address="x")
    db.add(customer)
    db.commit()
    order = Order(customer_id=customer.id)
    db.add(order)
    db.commit()
    db.add(Feedback(order_id=order.id, customer_id=customer.id, rating=4, comment="Neat folding"))
    db.commit()
    return order


def test_us5_ac1_staff_sees_rating_comment_order_and_customer(client, db, auth):
    order = _seed_feedback(db)
    res = client.get("/api/feedback", headers=auth("staff"))
    assert res.status_code == 200
    row = res.json()[0]
    assert row["rating"] == 4
    assert row["comment"] == "Neat folding"
    assert row["order_id"] == order.id
    assert row["customer_name"] == "Asha Rao"


def test_us5_ac2_admin_sees_empty_list_when_no_feedback(client, auth):
    res = client.get("/api/feedback", headers=auth("admin"))
    assert res.status_code == 200
    assert res.json() == []


def test_us5_ac3_customer_is_refused(client, db, auth):
    _seed_feedback(db)
    res = client.get("/api/feedback", headers=auth("customer"))
    assert res.status_code == 403


def test_us5_ac3_anonymous_is_unauthorized(client):
    assert client.get("/api/feedback").status_code == 401
