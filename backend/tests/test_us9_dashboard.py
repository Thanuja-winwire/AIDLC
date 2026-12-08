import pytest


def test_us9_ac1_counts_per_status(client, make_user, make_order, auth):
    admin = make_user("admin")
    make_order("Placed")
    make_order("Placed")
    make_order("Delivered")

    r = client.get("/api/dashboard", headers=auth(admin))

    assert r.status_code == 200
    counts = r.json()["order_counts"]
    assert counts["Placed"] == 2
    assert counts["Delivered"] == 1
    assert counts["Cancelled"] == 0  # empty statuses are present with zero
    assert r.json()["total_orders"] == 3


def test_us9_ac2_revenue_and_average_rating(
    client, make_user, make_order, make_payment, make_feedback, auth
):
    admin = make_user("admin")
    o1, o2 = make_order("Delivered"), make_order("Delivered")
    make_payment(o1, 50)
    make_payment(o2, 80)
    make_feedback(o1, 4)
    make_feedback(o2, 5)

    body = client.get("/api/dashboard", headers=auth(admin)).json()

    assert body["revenue"] == 130
    assert body["average_rating"] == 4.5
    assert body["feedback_count"] == 2


def test_dashboard_empty_state(client, make_user, auth):
    body = client.get("/api/dashboard", headers=auth(make_user("admin"))).json()
    assert body["revenue"] == 0
    assert body["average_rating"] is None
    assert body["total_orders"] == 0


def test_revenue_includes_overpayment_and_cancelled_orders(
    client, make_user, make_order, make_payment, auth
):
    admin = make_user("admin")
    make_payment(make_order("Delivered", total=100), 150)
    make_payment(make_order("Cancelled", total=100), 20)
    assert client.get("/api/dashboard", headers=auth(admin)).json()["revenue"] == 170


def test_average_rating_rounded_to_two_decimals(
    client, make_user, make_order, make_feedback, auth
):
    admin = make_user("admin")
    for rating in (5, 4, 4):
        make_feedback(make_order("Delivered"), rating)
    assert client.get("/api/dashboard", headers=auth(admin)).json()["average_rating"] == 4.33


@pytest.mark.parametrize("role", ["customer", "staff", "delivery_partner"])
def test_us9_ac3_dashboard_forbidden_for_non_admin(client, make_user, auth, role):
    r = client.get("/api/dashboard", headers=auth(make_user(role)))
    assert r.status_code == 403


def test_dashboard_requires_authentication(client):
    assert client.get("/api/dashboard").status_code == 401
    assert client.get("/api/dashboard", headers={"Authorization": "Bearer junk"}).status_code == 401


def test_deactivated_admin_is_rejected(client, make_user, auth):
    admin = make_user("admin", is_active=False)
    assert client.get("/api/dashboard", headers=auth(admin)).status_code == 401


@pytest.mark.parametrize("role", ["admin", "staff"])
def test_feedback_list_for_admin_and_staff(
    client, make_user, make_order, make_feedback, auth, role
):
    first = make_order("Delivered")
    second = make_order("Delivered")
    make_feedback(first, 3, "ok")
    make_feedback(second, 5, "great")

    r = client.get("/api/feedback", headers=auth(make_user(role)))

    assert r.status_code == 200
    items = r.json()
    assert [i["order_id"] for i in items] == [second.id, first.id]  # newest first
    assert items[0]["rating"] == 5
    assert items[0]["comment"] == "great"
    assert items[0]["order_reference"] == f"#{second.id}"


@pytest.mark.parametrize("role", ["customer", "delivery_partner"])
def test_feedback_list_forbidden_for_other_roles(client, make_user, auth, role):
    assert client.get("/api/feedback", headers=auth(make_user(role))).status_code == 403


def test_feedback_list_empty(client, make_user, auth):
    r = client.get("/api/feedback", headers=auth(make_user("admin")))
    assert r.status_code == 200
    assert r.json() == []
