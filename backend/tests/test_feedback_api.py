import pytest

from app import models


@pytest.fixture()
def customer(db_session, make_headers):
    user, headers = make_headers("customer", email="fb-customer@example.com")
    cust = models.Customer(user_id=user.id, name="Fiona")
    db_session.add(cust)
    db_session.commit()
    return cust, headers


def _order(db, cust, status="delivered"):
    order = models.Order(customer_id=cust.id, status=status, total=10)
    db.add(order)
    db.commit()
    return order


def test_us19_ac1_customer_submits_rating_and_comment(client, db_session, customer):
    cust, headers = customer
    order = _order(db_session, cust)
    res = client.post(
        "/api/feedback",
        json={"order_id": order.id, "rating": 5, "comment": "  Spotless  "},
        headers=headers,
    )
    assert res.status_code == 201
    body = res.json()
    assert body["rating"] == 5
    assert body["comment"] == "Spotless"
    assert body["order_id"] == order.id
    saved = db_session.query(models.Feedback).filter_by(order_id=order.id).one()
    assert saved.customer_id == cust.id


def test_us19_ac1_comment_is_optional(client, db_session, customer):
    cust, headers = customer
    order = _order(db_session, cust)
    res = client.post(
        "/api/feedback", json={"order_id": order.id, "rating": 3}, headers=headers
    )
    assert res.status_code == 201
    assert res.json()["comment"] is None


def test_us19_ac2_only_once_per_order(client, db_session, customer):
    cust, headers = customer
    order = _order(db_session, cust)
    payload = {"order_id": order.id, "rating": 4}
    assert client.post("/api/feedback", json=payload, headers=headers).status_code == 201
    second = client.post("/api/feedback", json={**payload, "rating": 1}, headers=headers)
    assert second.status_code == 409
    assert db_session.query(models.Feedback).count() == 1


def test_us19_ac3_only_delivered_orders(client, db_session, customer):
    cust, headers = customer
    order = _order(db_session, cust, status="processing")
    res = client.post(
        "/api/feedback", json={"order_id": order.id, "rating": 4}, headers=headers
    )
    assert res.status_code == 400
    assert db_session.query(models.Feedback).count() == 0


@pytest.mark.parametrize("rating", [0, 6, -1])
def test_us19_ac4_rating_must_be_between_1_and_5(client, db_session, customer, rating):
    cust, headers = customer
    order = _order(db_session, cust)
    res = client.post(
        "/api/feedback", json={"order_id": order.id, "rating": rating}, headers=headers
    )
    assert res.status_code == 400
    assert db_session.query(models.Feedback).count() == 0


def test_us19_other_customers_order_is_404(client, db_session, customer, make_headers):
    cust, _ = customer
    order = _order(db_session, cust)
    other_user, other_headers = make_headers("customer", email="other-c@example.com")
    db_session.add(models.Customer(user_id=other_user.id, name="Other"))
    db_session.commit()
    res = client.post(
        "/api/feedback", json={"order_id": order.id, "rating": 5}, headers=other_headers
    )
    assert res.status_code == 404


def test_us19_unknown_order_is_404(client, customer):
    _, headers = customer
    res = client.post("/api/feedback", json={"order_id": 9999, "rating": 5}, headers=headers)
    assert res.status_code == 404


def test_us19_access_rules(client, make_headers):
    assert client.post("/api/feedback", json={"order_id": 1, "rating": 5}).status_code == 401
    _, staff = make_headers("staff", email="fb-staff@example.com")
    res = client.post("/api/feedback", json={"order_id": 1, "rating": 5}, headers=staff)
    assert res.status_code == 403
