# Meridian Learning Portal

FastAPI backend (`backend/`) and React + Vite + Tailwind frontend (`frontend/`).

## Setup

Backend (Python 3.11+):

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
```

Frontend (Node 18+):

```bash
cd frontend
npm install
```

## Run

Start both halves; the frontend dev server proxies `/api` to the backend.

```bash
# terminal 1 - API on http://localhost:8000
cd backend && uvicorn app.main:app --reload --port 8000

# terminal 2 - UI on http://localhost:5173
cd frontend && npm run dev
```

Open http://localhost:5173, register an account (learner, instructor or admin), then sign in.

## Test

```bash
cd backend && pytest
cd frontend && npm test
```
