# Expense Tracker

FastAPI backend (`backend/`) and React + Vite frontend (`frontend/`).
This covers US-1 (register, log in and log out), US-2 (add an expense with amount, category and date, and see it at the top of your list straight away), US-3 (edit and delete an expense) and US-5 (dashboard with all-time and this-month totals, a monthly summary and recent transactions).

- **Backend**: FastAPI, SQLAlchemy, SQLite
- **Frontend**: React, Vite, Tailwind CSS

## Setup

Prerequisites: Python 3.11+, Node.js 18+ and npm.

Backend:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
```

Environment variables (set in `backend/.env`):

| Variable | Example | Purpose |
|---|---|---|
| `DATABASE_URL` | `sqlite:///./app.db` | SQLAlchemy database URL |
| `JWT_SECRET` | `change-me-to-a-long-random-string` | Secret used to sign session tokens |
| `JWT_ALGORITHM` | `HS256` | Token signing algorithm |
| `JWT_EXPIRE_MINUTES` | `60` | Session lifetime in minutes |
| `COOKIE_NAME` | `access_token` | Name of the session cookie |
| `CORS_ORIGINS` | `http://localhost:5173` | Comma-separated allowed origins |
| `COOKIE_SECURE` | `false` | Set `true` when served over HTTPS |

Frontend:

```bash
cd frontend
npm install
```

## Run

Start the backend (http://localhost:8000, interactive docs at /docs):

```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

Start the frontend in a second terminal (http://localhost:5173). Vite proxies `/api` to port 8000:

```bash
cd frontend
npm run dev
```

After signing in, the dashboard at `/` shows your totals, monthly summary and latest expenses. The API behind it is `GET /api/summary` and `GET /api/summary/monthly`.

## Test

Backend (from `backend/`):

```bash
cd backend
python -m pytest tests -v
```

Frontend (from `frontend/`):

```bash
cd frontend
npm test
```
