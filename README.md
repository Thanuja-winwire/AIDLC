# Service Orders

## Setup
```
cd backend && pip install -r requirements.txt
cd frontend && npm install
```

## Run
```
cd backend && uvicorn app.main:app --port 8000
cd frontend && npm run dev     # http://localhost:5173, proxies /api to :8000
```

## Test
```
cd backend && pytest
cd frontend && npm test
```
Tests for US-7 (manage services and pricing): `backend/tests/test_us7_services.py` (US7-AC1, US7-AC2, US7-AC3) and `frontend/src/__tests__/` (ServicesPage, ServiceForm, AppAuth).
