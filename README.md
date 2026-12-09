# Meridian Learning Portal

FastAPI backend (`backend/`) and React frontend (`frontend/`). This README currently covers the backend, which is what is built so far.

## Setup

Prerequisites: Python 3.11+ (Node 18+ will be needed once the frontend is added).

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

Environment variables (all optional, defaults shown):

```bash
export DATABASE_URL="sqlite:///./meridian.db"
export SECRET_KEY="change-me-in-production"
export ACCESS_TOKEN_MINUTES="60"
export CORS_ORIGINS="http://localhost:5173"
```

## Run

```bash
cd backend
uvicorn app.main:app --port 8000 --reload
```

API at http://localhost:8000/api (health check: http://localhost:8000/api/health, docs: http://localhost:8000/docs).

## Test

```bash
cd backend
python -m pytest
```
