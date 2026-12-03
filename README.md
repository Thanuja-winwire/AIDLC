# Laundry Service Catalog

FastAPI backend (`backend/`) and React + Vite frontend (`frontend/`).

## Setup

Prerequisites: Python 3.10+, Node.js 18+.

```bash
# backend
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env

# frontend
cd ../frontend
npm install
```

Environment variables (backend `.env`):

| Variable | Example |
|---|---|
| `DATABASE_URL` | `sqlite:///./app.db` |
| `JWT_SECRET` | `change-me-in-production` |
| `JWT_ALGORITHM` | `HS256` |
| `JWT_EXPIRE_MINUTES` | `60` |
| `CORS_ORIGINS` | `http://localhost:5173` |

## Run

```bash
# terminal 1 - API on http://localhost:8000
cd backend
uvicorn app.main:app --reload --port 8000

# terminal 2 - UI on http://localhost:5173 (proxies /api to port 8000)
cd frontend
npm run dev
```

## Test

```bash
# backend
cd backend
pytest

# frontend
cd frontend
npm test
```
