from tests.conftest import login


def test_register_login_me(client, customer):
    r = client.get("/api/auth/me", headers=customer)
    assert r.status_code == 200 and r.json()["role"] == "CUSTOMER" and "password" not in r.text


def test_duplicate_email_and_weak_password(client, customer):
    body = {"email": "CUST@example.com", "password": "Custom123", "full_name": "x"}
    assert client.post("/api/auth/register", json=body).status_code == 409
    body = {"email": "n@example.com", "password": "weak", "full_name": "x"}
    assert client.post("/api/auth/register", json=body).status_code == 422


def test_lockout_after_five_failures_generic_message(client, customer):
    for _ in range(5):
        r = client.post("/api/auth/login", json={"email": "cust@example.com", "password": "bad"})
        assert r.status_code == 401 and r.json()["error"]["message"] == "Invalid email or password"
    r = client.post("/api/auth/login", json={"email": "cust@example.com", "password": "Custom123"})
    assert r.status_code == 401


def test_ip_rate_limit(client):
    from app.security import login_limiter
    codes = [client.post("/api/auth/login", json={"email": "x@example.com", "password": "bad"}).status_code
             for _ in range(login_limiter.limit + 2)]
    assert 429 in codes


def test_requires_authentication_and_roles(client, customer, attendant, admin):
    assert client.get("/api/users").status_code == 401
    assert client.get("/api/users", headers=customer).status_code == 403
    assert client.get("/api/users", headers=attendant).status_code == 403
    assert client.get("/api/users", headers=admin).status_code == 200
    assert client.get("/api/reports/occupancy-now", headers=attendant).status_code == 403
    assert client.get("/api/audit", headers=customer).status_code == 403
    assert client.post("/api/parking/entries", headers=customer, json={"plate": "AB1"}).status_code == 403


def test_deactivated_user_rejected_immediately(client, admin, customer):
    uid = client.get("/api/auth/me", headers=customer).json()["id"]
    assert client.patch(f"/api/users/{uid}", headers=admin, json={"is_active": False}).status_code == 200
    assert client.get("/api/auth/me", headers=customer).status_code == 401
