import pytest
from fastapi.testclient import TestClient

from app import models, schemas  # noqa: F401  (loads schemas for coverage)
from app.database import get_db
from app.main import create_app
from app.routers import orders as orders_router


@pytest.fixture()
def client(db_session):
    """App with the orders router mounted (idempotent if main.py already includes it)."""
    app = create_app()
    app.include_router(orders_router.router)

    def _get_db():
        yield db_session

    app.dependency_overrides[get_db] = _get_db
    return TestClient(app)


def _order(db, customer, status="placed", payment_state="unpaid", total=10):
    order = models.Order(
        customer_id=customer.id, status=status, payment_state=payment_state, total=total
    )
    db.add(order)
    db.commit()
    return order


def _customer(db, name="Cathy"):
    c = models.Customer(name=name, email=f"{name}@example.com")
    db.add(c)
    db.commit()
    return c


def test_us4_ac1_admin_sees_all_orders_with_status_and_payment(client, db_session, make_headers):
    _, headers = make_headers("admin")
    partner, _ = make_headers("delivery_partner", name="Dave")
    cust = _customer(db_session)
    o1 = _order(db_session, cust, "placed", "unpaid")
    _order(db_session, cust, "processing", "paid")
    db_session.add(models.DeliveryTask(order_id=o1.id, task_type="pickup", partner_id=partner.id))
    db_session.commit()

    res = client.get("/api/orders", headers=headers)
    assert res.status_code == 200
    data = res.json()
    assert len(data) == 2
    by_id = {r["id"]: r for r in data}
    assert by_id[o1.id]["status"] == "placed"
    assert by_id[o1.id]["payment_state"] == "unpaid"
    assert by_id[o1.id]["customer_name"] == "Cathy"
    assert by_id[o1.id]["assigned_partner_name"] == "Dave"
    assert any(r["assigned_partner_name"] is None for r in data)


def test_us4_ac2_filter_by_status(client, db_session, make_headers):
    _, headers = make_headers("staff")
    cust = _customer(db_session)
    _order(db_session, cust, "placed")
    _order(db_session, cust, "processing")
    res = client.get("/api/orders?status=processing", headers=headers)
    assert res.status_code == 200
    assert [r["status"] for r in res.json()] == ["processing"]


def test_us4_ac3_empty_list(client, make_headers):
    _, headers = make_headers("admin")
    res = client.get("/api/orders", headers=headers)
    assert res.status_code == 200
    assert res.json() == []


def test_us4_access_rules(client, db_session, make_headers):
    assert client.get("/api/orders").status_code == 401
    _, partner_headers = make_headers("delivery_partner")
    assert client.get("/api/orders", headers=partner_headers).status_code == 403

    cuser, cheaders = make_headers("customer")
    mine = models.Customer(user_id=cuser.id, name="Me")
    other = _customer(db_session, "Other")
    db_session.add(mine)
    db_session.commit()
    _order(db_session, mine)
    _order(db_session, other)
    res = client.get("/api/orders", headers=cheaders)
    assert [r["customer_name"] for r in res.json()] == ["Me"]


def test_us4_list_item_schema_shape():
    item = schemas.OrderListItem(
        id=1,
        customer_id=1,
        customer_name="A",
        status="placed",
        total=10,
        payment_state="unpaid",
        assigned_partner_name=None,
    )
    assert item.assigned_partner_name is None
    assert item.status == "placed"
