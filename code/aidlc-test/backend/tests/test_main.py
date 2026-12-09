from fastapi.testclient import TestClient

from app.main import app, create_app


def test_us2_ac1_app_factory_serves_health():
    client = TestClient(create_app())
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_us2_ac1_module_level_app_allows_frontend_origin_via_cors():
    client = TestClient(app)
    response = client.get("/api/health", headers={"Origin": "http://localhost:5173"})
    assert response.status_code == 200
    assert response.headers.get("access-control-allow-origin") == "http://localhost:5173"
