import pytest

from tests.conftest import ADMIN_EMAIL, PASSWORD, login

NEW_USER = {
    "name": "New Staff",
    "email": "new.staff@test.com",
    "phone": "555",
    "password": "Temp1234!",
    "role": "staff",
}


@pytest.mark.us("US1-AC1")
def test_us1_ac1_admin_creates_staff_and_user_can_log_in(client, admin_headers):
    res = client.post("/api/users", json=NEW_USER, headers=admin_headers)
    assert res.status_code == 201
    body = res.json()
    assert body["role"] == "staff" and body["is_active"] is True
    assert "password" not in body and "password_hash" not in body

    res = login(client, NEW_USER["email"], NEW_USER["password"])
    assert res.status_code == 200
    token = res.json()["access_token"]
    me = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200 and me.json()["email"] == NEW_USER["email"]


@pytest.mark.us("US1-AC1")
def test_us1_ac1_admin_creates_delivery_partner(client, admin_headers):
    payload = {**NEW_USER, "email": "dp@test.com", "role": "delivery_partner"}
    res = client.post("/api/users", json=payload, headers=admin_headers)
    assert res.status_code == 201
    assert res.json()["role"] == "delivery_partner"


@pytest.mark.us("US1-AC1")
def test_us1_ac1_duplicate_email_rejected(client, admin_headers):
    assert client.post("/api/users", json=NEW_USER, headers=admin_headers).status_code == 201
    res = client.post("/api/users", json=NEW_USER, headers=admin_headers)
    assert res.status_code == 409


@pytest.mark.us("US1-AC1")
def test_us1_ac1_admin_lists_users(client, admin_headers):
    res = client.get("/api/users", headers=admin_headers)
    assert res.status_code == 200
    emails = {u["email"] for u in res.json()}
    assert ADMIN_EMAIL in emails and "staff@test.com" in emails


@pytest.mark.us("US1-AC2")
def test_us1_ac2_deactivated_user_cannot_log_in(client, admin_headers):
    created = client.post("/api/users", json=NEW_USER, headers=admin_headers).json()
    res = client.patch(
        f"/api/users/{created['id']}", json={"is_active": False}, headers=admin_headers
    )
    assert res.status_code == 200 and res.json()["is_active"] is False
    assert login(client, NEW_USER["email"], NEW_USER["password"]).status_code == 403


@pytest.mark.us("US1-AC2")
def test_us1_ac2_deactivated_user_existing_token_rejected(client, admin_headers):
    created = client.post("/api/users", json=NEW_USER, headers=admin_headers).json()
    token = login(client, NEW_USER["email"], NEW_USER["password"]).json()["access_token"]
    client.patch(f"/api/users/{created['id']}", json={"is_active": False}, headers=admin_headers)
    res = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 401


@pytest.mark.us("US1-AC2")
def test_us1_ac2_reactivated_user_can_log_in_again(client, admin_headers):
    created = client.post("/api/users", json=NEW_USER, headers=admin_headers).json()
    url = f"/api/users/{created['id']}"
    client.patch(url, json={"is_active": False}, headers=admin_headers)
    client.patch(url, json={"is_active": True}, headers=admin_headers)
    assert login(client, NEW_USER["email"], NEW_USER["password"]).status_code == 200


@pytest.mark.us("US1-AC2")
def test_us1_ac2_admin_cannot_deactivate_self(client, admin_headers):
    me = client.get("/api/auth/me", headers=admin_headers).json()
    res = client.patch(f"/api/users/{me['id']}", json={"is_active": False}, headers=admin_headers)
    assert res.status_code == 400


@pytest.mark.us("US1-AC2")
def test_us1_ac2_update_unknown_user_404(client, admin_headers):
    res = client.patch("/api/users/9999", json={"is_active": False}, headers=admin_headers)
    assert res.status_code == 404


@pytest.mark.us("US1-AC3")
def test_us1_ac3_staff_forbidden_from_user_management(client, staff_headers):
    assert client.get("/api/users", headers=staff_headers).status_code == 403
    assert client.post("/api/users", json=NEW_USER, headers=staff_headers).status_code == 403
    assert client.patch("/api/users/1", json={"is_active": False}, headers=staff_headers).status_code == 403


@pytest.mark.us("US1-AC3")
def test_us1_ac3_unauthenticated_rejected(client):
    assert client.get("/api/users").status_code == 401
    assert client.post("/api/users", json=NEW_USER).status_code == 401


@pytest.mark.us("US1-AC3")
def test_us1_ac3_admin_cannot_create_admin_via_api(client, admin_headers):
    payload = {**NEW_USER, "email": "x@test.com", "role": "admin"}
    res = client.post("/api/users", json=payload, headers=admin_headers)
    assert res.status_code == 422


@pytest.mark.us("US1-AC1")
def test_us1_ac1_wrong_password_rejected(client):
    assert login(client, ADMIN_EMAIL, "wrong-password").status_code == 401
    assert login(client, ADMIN_EMAIL, PASSWORD).status_code == 200
