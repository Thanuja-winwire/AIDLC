# Laundry Management

Backend (FastAPI) in `backend/`, frontend (React + Vite) in `frontend/`.

## Setup

Prerequisites: Python 3.11+ and Node.js 18+.

```bash
# backend
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env

# frontend
cd ../frontend
npm install
```

Environment variables (`backend/.env`):

```
DATABASE_URL=sqlite:///./laundry.db
SECRET_KEY=change-me-to-a-long-random-string
TOKEN_EXPIRE_MINUTES=60
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=change-me-admin
```

## Run

```bash
# terminal 1: API on http://localhost:8000
cd backend
uvicorn app.main:app --reload --port 8000

# terminal 2: web app on http://localhost:5173 (proxies /api to port 8000)
cd frontend
npm run dev
```

Sign in with the `ADMIN_EMAIL` / `ADMIN_PASSWORD` values above.

## Test

```bash
# backend
cd backend
python -m pytest

# frontend
cd frontend
npm test
```
