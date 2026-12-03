# Laundry Management

FastAPI backend (`backend/`) and React + Vite frontend (`frontend/`).

## Setup

Prerequisites: Python 3.11+ and Node.js 18+.

Backend:

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # adjust values as needed
```

Environment variables (`backend/.env`):

| Variable | Example | Purpose |
|---|---|---|
| `DATABASE_URL` | `sqlite:///./laundry.db` | Database connection |
| `SECRET_KEY` | `change-me-to-a-long-random-string` | Signs sign-in tokens |
| `TOKEN_EXPIRE_MINUTES` | `60` | Token lifetime |
| `ADMIN_NAME` | `Administrator` | Seeded admin name (optional) |
| `ADMIN_EMAIL` | `admin@example.com` | Seeded admin (optional) |
| `ADMIN_PASSWORD` | `Admin@12345` | Seeded admin password (optional) |
| `CORS_ORIGINS` | `http://localhost:5173` | Allowed frontend origins |

Frontend:

```bash
cd frontend
npm install
```

Optional, to run the frontend tests from the repository root:

```bash
npm install
```

## Run

Start both together (the frontend proxies `/api` to the backend):

```bash
# terminal 1: API on http://localhost:8000
cd backend && uvicorn app.main:app --port 8000 --reload
# terminal 2: web app on http://localhost:5173
cd frontend && npm run dev
```

Backend API: http://localhost:8000. On first start an Admin is seeded from
`ADMIN_EMAIL` / `ADMIN_PASSWORD` (defaults: `admin@example.com` / `Admin@12345`).
Change these outside local development.

## Test

```bash
# backend
cd backend && python -m pytest --cov=app
# frontend
cd frontend && npm test
# frontend, from the repository root
npm test
```
