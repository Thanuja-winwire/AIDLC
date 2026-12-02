def test_area_crud_and_duplicate(client, admin):
    r = client.post("/api/areas", headers=admin, json={"name": "A", "location": "x", "capacity": 2})
    assert r.status_code == 201
    dup = client.post("/api/areas", headers=admin, json={"name": "A", "location": "x", "capacity": 2})
    assert dup.status_code == 409
    aid = r.json()["id"]
    assert client.patch(f"/api/areas/{aid}", headers=admin, json={"location": "y"}).json()["location"] == "y"
    assert client.delete(f"/api/areas/{aid}", headers=admin).status_code == 204


def test_attendant_cannot_manage_inventory(client, attendant):
    r = client.post("/api/areas", headers=attendant, json={"name": "A", "location": "x", "capacity": 2})
    assert r.status_code == 403


def test_slot_capacity_and_unique_number(client, admin):
    area = client.post("/api/areas", headers=admin, json={"name": "S", "location": "", "capacity": 1}).json()
    body = {"area_id": area["id"], "number": "1", "vehicle_type": "car"}
    assert client.post("/api/slots", headers=admin, json=body).status_code == 201
    assert client.post("/api/slots", headers=admin, json={**body, "number": "2"}).status_code == 409


def test_area_with_slots_cannot_be_deleted(client, admin, setup_lot):
    r = client.delete(f"/api/areas/{setup_lot['area']['id']}", headers=admin)
    assert r.status_code == 409


def test_slot_out_of_service_toggle_and_listing(client, admin, setup_lot):
    sid = setup_lot["slots"]["A1"]["id"]
    r = client.patch(f"/api/slots/{sid}", headers=admin, json={"out_of_service": True})
    assert r.json()["status"] == "out_of_service"
    listing = client.get("/api/slots?status=out_of_service", headers=admin).json()
    assert [s["id"] for s in listing] == [sid]
    r = client.patch(f"/api/slots/{sid}", headers=admin, json={"out_of_service": False})
    assert r.json()["status"] == "available"


def test_vehicle_plate_normalized_and_unique(client, customer, car):
    assert car["plate_number"] == "ABC123"
    dup = client.post("/api/vehicles", headers=customer,
                      json={"plate_number": "A B C 1 2 3", "vehicle_type": "car"})
    assert dup.status_code == 409


def test_customer_sees_only_own_vehicles(client, customer, car):
    other = client.post("/api/auth/register", json={
        "username": "other", "password": "password1", "full_name": "O"})
    assert other.status_code == 201
    tok = client.post("/api/auth/login", json={"username": "other", "password": "password1"}).json()
    h = {"Authorization": f"Bearer {tok['access_token']}"}
    assert client.get("/api/vehicles", headers=h).json() == []
    assert client.patch(f"/api/vehicles/{car['id']}", headers=h, json={"plate_number": "ZZZ"}).status_code == 404


def test_staff_registers_vehicle_for_customer(client, attendant, customer_id):
    r = client.post("/api/vehicles", headers=attendant, json={
        "plate_number": "xyz9", "vehicle_type": "truck", "owner_id": customer_id})
    assert r.status_code == 201
    assert r.json()["owner_id"] == customer_id
    missing = client.post("/api/vehicles", headers=attendant, json={
        "plate_number": "xyz8", "vehicle_type": "truck"})
    assert missing.status_code == 400


def test_vehicle_delete_blocked_with_history(client, customer, car, admin, setup_lot):
    client.post("/api/violations", headers=admin, json={
        "vehicle_id": car["id"], "type": "other", "notes": "", "fine_amount": "5.00"})
    assert client.delete(f"/api/vehicles/{car['id']}", headers=customer).status_code == 409
