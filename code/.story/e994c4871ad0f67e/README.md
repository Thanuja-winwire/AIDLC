# Laundry Service

FastAPI backend (`backend/`) and React + Vite + Tailwind frontend (`frontend/`).
This part covers customers tracking, cancelling and viewing payments on their orders.

## Setup

Prerequisites: Python 3.11+, Node.js 18+ and npm.

Backend:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

Frontend:

```bash
cd frontend
npm install
```

Environment variables (backend, all optional, prefix `LAUNDRY_`; they can also go in `backend/.env`):

```bash
export LAUNDRY_DATABASE_URL="sqlite:///./laundry.db"
export LAUNDRY_JWT_SECRET="change-me-in-production"
export LAUNDRY_JWT_ALGORITHM="HS256"
export LAUNDRY_ACCESS_TOKEN_MINUTES="480"
export LAUNDRY_CORS_ORIGINS='["http://localhost:5173"]'
```

## Run

Backend (http://localhost:8000, API under `/api`):

```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

Frontend (http://localhost:5173, proxies `/api` to `localhost:8000`):

```bash
cd frontend
npm run dev
```

The frontend reads the login token from `localStorage` under the key `token`.

## Test

Backend:

```bash
cd backend
pytest
```

Frontend:

```bash
cd frontend
npm test
```
