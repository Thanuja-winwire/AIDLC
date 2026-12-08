from app.core.deps import get_current_user  # noqa: F401
from app.core.security import verify_password
from app.models.user import User

NEW = {
    "name": "Dev Partner",
    "email": "dev@example.com",
    "phone": "555-0100",
    "password": "temp-pass-123",
    "role": "delivery_partner",
}


def test_us8_ac1_admin_creates_delivery_partner(client, db, make_user, auth):
    admin = make_user("admin")
    res = client.post("/api/users", json=NEW, headers=auth(admin))
    assert res.status_code == 201
    body = res.json()
    assert body["role"] == "delivery_partner" and body["is_active"] is True
    assert "password" not in body and "password_hash" not in body
    stored = db.query(User).filter_by(email="dev@example.com").one()
    assert verify_password("temp-pass-123", stored.password_hash)
    assert not verify_password("wrong", stored.password_hash)
    # the new account can authenticate with a token carrying its role
    token_res = client.get("/api/users", headers=auth(stored))
    assert token_res.status_code == 403  # authenticated, but not an admin


def test_us8_duplicate_email_conflicts(client, make_user, auth):
    admin = make_user("admin")
    client.post("/api/users", json=NEW, headers=auth(admin))
    assert client.post("/api/users", json=NEW, headers=auth(admin)).status_code == 409


def test_us8_admin_role_not_creatable(client, make_user, auth):
    admin = make_user("admin")
    res = client.post("/api/users", json={**NEW, "role": "admin"}, headers=auth(admin))
    assert res.status_code == 422


def test_us8_ac2_deactivated_user_is_refused(client, make_user, auth):
    admin = make_user("admin")
    staff = make_user("staff")
    res = client.patch(f"/api/users/{staff.id}", json={"is_active": False}, headers=auth(staff))
    assert res.status_code == 403
    res = client.patch(f"/api/users/{staff.id}", json={"is_active": False}, headers=auth(admin))
    assert res.status_code == 200 and res.json()["is_active"] is False
    # a deactivated user's token no longer works (401)
    assert client.get("/api/users", headers=auth(staff)).status_code == 401
    # reactivation restores access path (now 403: staff is not admin)
    client.patch(f"/api/users/{staff.id}", json={"is_active": True}, headers=auth(admin))
    assert client.get("/api/users", headers=auth(staff)).status_code == 403


def test_us8_patch_unknown_user_404(client, make_user, auth):
    admin = make_user("admin")
    res = client.patch("/api/users/9999", json={"is_active": False}, headers=auth(admin))
    assert res.status_code == 404


def test_us8_list_filters_by_role(client, make_user, auth):
    admin = make_user("admin")
    make_user("staff")
    make_user("delivery_partner")
    make_user("customer")
    all_users = client.get("/api/users", headers=auth(admin)).json()
    assert {u["role"] for u in all_users} == {"staff", "delivery_partner"}
    only = client.get("/api/users?role=staff", headers=auth(admin)).json()
    assert [u["role"] for u in only] == ["staff"]


def test_us8_ac3_non_admin_forbidden(client, make_user, auth):
    for role in ("staff", "customer", "delivery_partner"):
        user = make_user(role)
        assert client.get("/api/users", headers=auth(user)).status_code == 403
        assert client.post("/api/users", json=NEW, headers=auth(user)).status_code == 403
    assert client.get("/api/users").status_code == 401
