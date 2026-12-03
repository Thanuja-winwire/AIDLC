import pytest
from fastapi.testclient import TestClient

from app import models
from app.database import get_db
from app.main import create_app
from app.routers import orders as orders_router


@pytest.fixture()
def client(db_session):
    app = create_app()
    app.include_router(orders_router.router)

    def _get_db():
        yield db_session

    app.dependency_overrides[get_db] = _get_db
    return TestClient(app)


def _setup(db, make_headers, total=100, amounts=()):
    cuser, headers = make_headers("customer")
    cust = models.Customer(user_id=cuser.id, name="Me")
    db.add(cust)
    db.commit()
    order = models.Order(customer_id=cust.id, total=total)
    db.add(order)
    db.commit()
    for amt in amounts:
        db.add(models.Payment(order_id=order.id, amount=amt, method="cash"))
    db.commit()
    return order, headers


def test_us18_ac1_summary_partial(client, db_session, make_headers):
    order, headers = _setup(db_session, make_headers, 100, [30, 20])
    res = client.get(f"/api/orders/{order.id}/payment-summary", headers=headers)
    assert res.status_code == 200
    body = res.json()
    assert body["total"] == 100
    assert body["paid_amount"] == 50
    assert body["balance"] == 50
    assert body["payment_state"] == "partial"
    assert len(body["payments"]) == 2
    listed = client.get(f"/api/orders/{order.id}/payments", headers=headers)
    assert [p["amount"] for p in listed.json()] == [30, 20]


def test_us18_ac2_unpaid_and_paid_states(client, db_session, make_headers):
    order, headers = _setup(db_session, make_headers, 80, [])
    body = client.get(f"/api/orders/{order.id}/payment-summary", headers=headers).json()
    assert body["payment_state"] == "unpaid"
    assert body["balance"] == 80
    assert body["payments"] == []

    db_session.add(models.Payment(order_id=order.id, amount=80, method="card"))
    db_session.commit()
    body = client.get(f"/api/orders/{order.id}/payment-summary", headers=headers).json()
    assert body["payment_state"] == "paid"
    assert body["balance"] == 0


def test_us18_ac3_customer_cannot_see_other_customers_order(client, db_session, make_headers):
    order, _ = _setup(db_session, make_headers, 50, [10])
    _, other_headers = make_headers("customer", email="other@example.com")
    for path in ("payment-summary", "payments"):
        res = client.get(f"/api/orders/{order.id}/{path}", headers=other_headers)
        assert res.status_code == 404
    _, admin_headers = make_headers("admin")
    assert client.get(
        f"/api/orders/{order.id}/payment-summary", headers=admin_headers
    ).status_code == 200
    assert client.get("/api/orders/9999/payment-summary", headers=admin_headers).status_code == 404
    assert client.get(f"/api/orders/{order.id}/payments").status_code == 401
