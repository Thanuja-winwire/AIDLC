# Laundry Service

FastAPI backend (`backend/`) and React + Tailwind frontend (`frontend/`).

## Setup

```bash
cd backend && python -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt
cd ../frontend && npm install
```

## Run

```bash
# terminal 1 (port 8000)
cd backend && uvicorn app.main:app --reload
# terminal 2 (port 5173, proxies /api to 8000)
cd frontend && npm run dev
```

The order form loads services from `GET /api/services?active_only=true`.

## Test

```bash
cd backend && pytest
cd frontend && npm test
```
