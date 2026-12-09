# Meridian Learning Portal

FastAPI backend (`backend/`) and React + Vite frontend (`frontend/`).

## Setup

Prerequisites: Python 3.11+ and Node.js 18+.

Backend:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

Frontend:

```bash
cd frontend
npm install
```

Environment variables (all optional; defaults shown work for local development):

```bash
export DATABASE_URL="sqlite:///./meridian.db"
export SECRET_KEY="change-me-in-production"
export ACCESS_TOKEN_MINUTES="60"
export CORS_ORIGINS="http://localhost:5173,http://127.0.0.1:5173"
```

## Run

Backend (http://localhost:8000, health check at `/api/health`):

```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

Frontend (http://localhost:5173, proxies `/api` to port 8000):

```bash
cd frontend
npm run dev
```

## Test

Backend:

```bash
cd backend
python -m pytest tests
```

Frontend:

```bash
cd frontend
npm test
```
