# Expense Tracker

FastAPI backend (SQLite) for tracking personal expenses. This story (US-3) covers editing and deleting an expense.

## Setup

Prerequisites: Python 3.11+.

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
```

Environment variables (`backend/.env`):

| Variable | Example | Purpose |
|---|---|---|
| `SECRET_KEY` | `change-me-to-a-long-random-string` | Signs login tokens |
| `TOKEN_EXPIRE_MINUTES` | `60` | Login token lifetime |
| `FRONTEND_ORIGIN` | `http://localhost:5173` | Allowed CORS origin |
| `DATABASE_URL` | `sqlite:///./expenses.db` | Database connection |

## Run

```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

API at http://localhost:8000 (interactive docs at http://localhost:8000/docs).

## Test

```bash
cd backend
pytest
```
