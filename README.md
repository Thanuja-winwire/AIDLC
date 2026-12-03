# Laundry Service

## Setup
```bash
cd backend && python -m venv .venv && . .venv/bin/activate && pip install -r requirements.txt && cp .env.example .env
cd ../frontend && npm install
```

## Run
```bash
# terminal 1 (API on :8000)
cd backend && uvicorn app.main:app --port 8000
# terminal 2 (UI on :5173, proxies /api to :8000)
cd frontend && npm run dev
```
Open http://localhost:5173/staff/orders/1

## Test
```bash
cd backend && python -m pytest
cd frontend && npm test
```
