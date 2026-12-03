# Laundry Management

FastAPI backend (`backend/`) and React + Vite frontend (`frontend/`).
This part covers time-slot configuration (US-03): admins add slots and activate/deactivate them.

## Setup

Backend:

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Frontend:

```bash
cd frontend
npm install
```

## Run

```bash
# terminal 1 – API on http://localhost:8000
cd backend && uvicorn app.main:app --reload --port 8000

# terminal 2 – UI on http://localhost:5173 (proxies /api to the backend)
cd frontend && npm run dev
```

The slot page is at `/admin/slots` and needs an admin token in `localStorage` (`laundry_token`).

## Test

```bash
cd backend && pytest
cd frontend && npm test
```
