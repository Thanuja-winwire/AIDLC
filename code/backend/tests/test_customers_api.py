def test_customer_crud_and_search(client, exec1_h):
    r = client.post(
        "/api/customers",
        json={"name": "Acme Corp", "company": "Acme", "email": "a@acme.com", "phone": "555"},
        headers=exec1_h,
    )
    assert r.status_code == 201
    c = r.json()
    assert c["owner_name"] == "Exec One"
    client.post("/api/customers", json={"name": "Globex"}, headers=exec1_h)
    found = client.get("/api/customers", params={"q": "acme"}, headers=exec1_h).json()
    assert found["total"] == 1 and found["items"][0]["id"] == c["id"]
    upd = client.patch(f"/api/customers/{c['id']}", json={"notes": "VIP"}, headers=exec1_h)
    assert upd.status_code == 200 and upd.json()["notes"] == "VIP"
    assert client.get(f"/api/customers/{c['id']}", headers=exec1_h).json()["notes"] == "VIP"


def test_customer_validation(client, exec1_h):
    assert client.post("/api/customers", json={"name": ""}, headers=exec1_h).status_code == 422
    assert client.post("/api/customers", json={"name": "A", "email": "bad"}, headers=exec1_h).status_code == 422
    blank = client.post("/api/customers", json={"name": "A", "email": ""}, headers=exec1_h)
    assert blank.status_code == 201 and blank.json()["email"] is None


def test_pagination(client, exec1_h):
    for n in range(3):
        client.post("/api/customers", json={"name": f"C{n}"}, headers=exec1_h)
    page = client.get("/api/customers", params={"page": 2, "page_size": 2}, headers=exec1_h).json()
    assert page["total"] == 3 and len(page["items"]) == 1 and page["page"] == 2


def test_admin_reassigns_owner(client, exec1_h, exec2, admin_h, make_user):
    c = client.post("/api/customers", json={"name": "A"}, headers=exec1_h).json()
    r = client.patch(f"/api/customers/{c['id']}/owner", json={"owner_id": exec2.id}, headers=admin_h)
    assert r.status_code == 200 and r.json()["owner_id"] == exec2.id
    inactive = make_user("Gone", "gone@example.com", is_active=False)
    bad = client.patch(f"/api/customers/{c['id']}/owner", json={"owner_id": inactive.id}, headers=admin_h)
    assert bad.status_code == 400
