# Expense Tracker

A web app for tracking personal expenses. This slice (US-2) lets a logged-in user add an expense (amount, category, date) and see it appear at the top of their list straight away.

- **Backend**: FastAPI, SQLAlchemy, SQLite (`backend/`)
- **Frontend**: React, Vite, Tailwind CSS (`frontend/`)

## Setup

Backend:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # then edit values as needed
```

Frontend:

```bash
cd frontend
npm install
```

## Run

Start both halves together. The frontend dev server proxies `/api` to the backend on port 8000.

```bash
# Terminal 1 - backend (http://localhost:8000)
cd backend
uvicorn app.main:app --reload --port 8000

# Terminal 2 - frontend (http://localhost:5173)
cd frontend
npm run dev
```

Login and registration belong to US-1. Until it is merged, `/login` is a placeholder and `/api/auth/me` is not available.

## Test

```bash
# Backend
cd backend
pytest

# Frontend
cd frontend
npm test
```
