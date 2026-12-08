from app.models import Feedback


def _payload(rating=5, comment="Great"):
    body = {"rating": rating}
    if comment is not None:
        body["comment"] = comment
    return body


def test_us4_ac1_submit_on_delivered_order_saves_and_links(client, db, make_user, make_order, auth):
    user = make_user()
    order = make_order(user, "Delivered")
    r = client.post(f"/api/orders/{order.id}/feedback", json=_payload(4, "Tasty"), headers=auth(user))
    assert r.status_code == 201
    assert r.json()["rating"] == 4 and r.json()["order_id"] == order.id
    saved = db.query(Feedback).filter_by(order_id=order.id).one()
    assert saved.comment == "Tasty" and saved.customer_id == user.id


def test_us4_ac1_comment_is_optional(client, make_user, make_order, auth):
    user = make_user()
    order = make_order(user, "Delivered")
    r = client.post(f"/api/orders/{order.id}/feedback", json={"rating": 3}, headers=auth(user))
    assert r.status_code == 201 and r.json()["comment"] is None


def test_us4_ac2_not_delivered_is_rejected(client, make_user, make_order, auth):
    user = make_user()
    order = make_order(user, "Preparing")
    r = client.post(f"/api/orders/{order.id}/feedback", json=_payload(), headers=auth(user))
    assert r.status_code == 409


def test_us4_ac3_second_feedback_is_rejected(client, db, make_user, make_order, auth):
    user = make_user()
    order = make_order(user, "Delivered")
    url = f"/api/orders/{order.id}/feedback"
    assert client.post(url, json=_payload(5), headers=auth(user)).status_code == 201
    assert client.post(url, json=_payload(1), headers=auth(user)).status_code == 409
    assert db.query(Feedback).filter_by(order_id=order.id).count() == 1


def test_rating_out_of_range_is_422(client, make_user, make_order, auth):
    user = make_user()
    order = make_order(user, "Delivered")
    for bad in (0, 6, -1):
        r = client.post(f"/api/orders/{order.id}/feedback", json={"rating": bad}, headers=auth(user))
        assert r.status_code == 422


def test_other_customers_order_is_404(client, make_user, make_order, auth):
    owner = make_user("a@example.com")
    other = make_user("b@example.com")
    order = make_order(owner, "Delivered")
    r = client.post(f"/api/orders/{order.id}/feedback", json=_payload(), headers=auth(other))
    assert r.status_code == 404


def test_unknown_order_is_404(client, make_user, auth):
    user = make_user()
    assert client.post("/api/orders/999/feedback", json=_payload(), headers=auth(user)).status_code == 404


def test_non_customer_role_is_403(client, make_user, make_order, auth):
    owner = make_user("a@example.com")
    admin = make_user("admin@example.com", role="admin")
    order = make_order(owner, "Delivered")
    r = client.post(f"/api/orders/{order.id}/feedback", json=_payload(), headers=auth(admin))
    assert r.status_code == 403


def test_unauthenticated_is_401(client, make_user, make_order):
    order = make_order(make_user(), "Delivered")
    assert client.post(f"/api/orders/{order.id}/feedback", json=_payload()).status_code == 401
