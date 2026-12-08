# Laundry Management

## Setup
Backend (Python 3.11+):
```
cd code/backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
```
Frontend (Node 18+):
```
cd code/frontend
npm install
```

## Run
```
cd code/backend && uvicorn app.main:app --reload --port 8000
cd code/frontend && npm run dev     # http://localhost:5173, /api is proxied to port 8000
```
Interactive API docs: http://localhost:8000/docs

## Test
```
cd code/backend && pytest
cd code/frontend && npm test
```
Tests for US-7 (manage services and pricing): `backend/tests/test_us7_services.py` (US7-AC1, US7-AC2, US7-AC3) and `frontend/src/__tests__/` (ServicesPage, ServiceForm, AppAuth).
