def test_login_success_and_me(client, admin):
    r = client.get("/api/auth/me", headers=admin)
    assert r.status_code == 200
    assert r.json()["role"] == "admin"


def test_login_wrong_password(client):
    r = client.post("/api/auth/login", json={"username": "admin", "password": "nope"})
    assert r.status_code == 401


def test_register_creates_customer_only(client):
    r = client.post("/api/auth/register", json={
        "username": "bob", "password": "password1", "full_name": "Bob", "role": "admin"})
    assert r.status_code == 201
    assert r.json()["role"] == "customer"


def test_register_duplicate_and_short_password(client, customer):
    dup = client.post("/api/auth/register", json={
        "username": "casey", "password": "password1", "full_name": "X"})
    assert dup.status_code == 409
    short = client.post("/api/auth/register", json={
        "username": "newbie", "password": "short", "full_name": "X"})
    assert short.status_code == 422


def test_unauthenticated_is_401(client):
    assert client.get("/api/areas").status_code == 401


def test_customer_cannot_create_users(client, customer):
    r = client.post("/api/users", headers=customer, json={
        "username": "evil", "password": "password1", "full_name": "E", "role": "admin"})
    assert r.status_code == 403


def test_admin_creates_attendant_and_deactivates(client, admin):
    r = client.post("/api/users", headers=admin, json={
        "username": "att", "password": "password1", "full_name": "Att", "role": "attendant"})
    assert r.status_code == 201
    uid = r.json()["id"]
    assert client.patch(f"/api/users/{uid}", headers=admin, json={"is_active": False}).status_code == 200
    login = client.post("/api/auth/login", json={"username": "att", "password": "password1"})
    assert login.status_code == 401


def test_admin_cannot_deactivate_self(client, admin):
    me = client.get("/api/auth/me", headers=admin).json()
    r = client.patch(f"/api/users/{me['id']}", headers=admin, json={"is_active": False})
    assert r.status_code == 400
