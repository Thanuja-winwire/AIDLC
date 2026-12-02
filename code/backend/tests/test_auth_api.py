PASSWORD = "Password123"  # matches the password set by the make_user fixture in conftest.py


def test_login_success_and_me(client, admin):
    r = client.post("/api/auth/login", json={"email": "ADMIN@example.com", "password": PASSWORD})
    assert r.status_code == 200
    body = r.json()
    assert body["token_type"] == "bearer"
    assert body["user"]["role"] == "admin"
    me = client.get("/api/auth/me", headers={"Authorization": f"Bearer {body['access_token']}"})
    assert me.status_code == 200 and me.json()["email"] == "admin@example.com"


def test_login_wrong_password_and_unknown(client, admin):
    assert client.post("/api/auth/login", json={"email": "admin@example.com", "password": "nope"}).status_code == 401
    assert client.post("/api/auth/login", json={"email": "x@example.com", "password": PASSWORD}).status_code == 401


def test_deactivated_user_cannot_login_and_token_rejected(client, admin_h, exec1, exec1_h):
    assert client.get("/api/auth/me", headers=exec1_h).status_code == 200
    r = client.patch(f"/api/users/{exec1.id}", json={"is_active": False}, headers=admin_h)
    assert r.status_code == 200
    assert client.get("/api/auth/me", headers=exec1_h).status_code == 401
    assert client.post("/api/auth/login", json={"email": exec1.email, "password": PASSWORD}).status_code == 401


def test_requires_token(client):
    assert client.get("/api/customers").status_code == 401
    assert client.get("/api/health").json() == {"status": "ok"}


def test_admin_creates_and_lists_users(client, admin_h):
    r = client.post(
        "/api/users",
        json={"name": "New", "email": "new@example.com", "password": "longenough1", "role": "sales_executive"},
        headers=admin_h,
    )
    assert r.status_code == 201
    dup = client.post(
        "/api/users",
        json={"name": "Dup", "email": "NEW@example.com", "password": "longenough1"},
        headers=admin_h,
    )
    assert dup.status_code == 409
    short = client.post(
        "/api/users", json={"name": "S", "email": "s@example.com", "password": "short"}, headers=admin_h
    )
    assert short.status_code == 422
    page = client.get("/api/users", headers=admin_h).json()
    assert page["total"] >= 2 and "items" in page


def test_admin_cannot_deactivate_or_demote_self(client, admin, admin_h):
    assert client.patch(f"/api/users/{admin.id}", json={"is_active": False}, headers=admin_h).status_code == 400
    assert client.patch(f"/api/users/{admin.id}", json={"role": "sales_executive"}, headers=admin_h).status_code == 400
