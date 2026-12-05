def test_register_and_login(client):
    r = client.post("/api/auth/register", json={"email": "New@Example.com", "password": "password123", "full_name": "New User", "role": "client"})
    assert r.status_code == 201
    assert r.json()["email"] == "new@example.com"
    r = client.post("/api/auth/login", json={"email": "new@example.com", "password": "password123"})
    assert r.status_code == 200
    token = r.json()["access_token"]
    me = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200 and me.json()["role"] == "client"


def test_register_duplicate_and_validation(client):
    body = {"email": "a@example.com", "password": "password123", "full_name": "A", "role": "freelancer"}
    assert client.post("/api/auth/register", json=body).status_code == 201
    r = client.post("/api/auth/register", json=body)
    assert r.status_code == 409 and r.json()["code"] == "EMAIL_TAKEN"
    assert client.post("/api/auth/register", json={**body, "email": "b@example.com", "password": "short"}).status_code == 422
    assert client.post("/api/auth/register", json={**body, "email": "c@example.com", "role": "admin"}).status_code == 422


def test_login_wrong_password_and_unauthenticated(client, alex):
    r = client.post("/api/auth/login", json={"email": "alex@example.com", "password": "wrongpass1"})
    assert r.status_code == 401
    assert client.get("/api/auth/me").status_code == 401
    assert client.get("/api/auth/me", headers={"Authorization": "Bearer junk"}).status_code == 401


def test_admin_manage_users(admin, alex, jordan, client):
    users = admin.get("/api/admin/users").json()
    assert {u["role"] for u in users} == {"admin", "client", "freelancer"}
    assert len(admin.get("/api/admin/users?role=client").json()) == 1

    r = admin.post(f"/api/admin/users/{jordan.user['id']}/suspend")
    assert r.status_code == 200 and r.json()["is_active"] is False
    assert jordan.get("/api/auth/me").status_code == 403
    login = client.post("/api/auth/login", json={"email": "jordan@example.com", "password": "password123"})
    assert login.status_code == 403
    assert len(admin.get("/api/admin/users?status=suspended").json()) == 1

    assert admin.post(f"/api/admin/users/{jordan.user['id']}/reactivate").json()["is_active"] is True
    assert jordan.get("/api/auth/me").status_code == 200


def test_admin_cannot_suspend_self_and_roles_gated(admin, alex):
    assert admin.post(f"/api/admin/users/{admin.user['id']}/suspend").status_code == 403
    assert alex.get("/api/admin/users").status_code == 403
    assert admin.post("/api/admin/users/9999/suspend").status_code == 404


def test_admin_overview(admin, alex, contract_setup):
    r = admin.get("/api/admin/overview")
    assert r.status_code == 200
    body = r.json()
    assert body["contracts"] == 1 and body["users"]["client"] == 1
    assert alex.get("/api/admin/overview").status_code == 403
