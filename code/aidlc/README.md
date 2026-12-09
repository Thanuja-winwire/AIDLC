# Meridian Learning Portal

FastAPI backend (`backend/`) and React + Vite + Tailwind frontend (`frontend/`).

## Setup

Backend (Python 3.11+):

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
export CORS_ORIGINS="http://localhost:5173,http://127.0.0.1:5173"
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

Frontend (Vite dev server, proxies `/api` to the backend):
```
cd frontend
npm run dev
```

Learner pages: `/my-courses` (dashboard with progress) and `/learn/:courseId` (read lessons, mark complete).

Open http://localhost:5173, register an account (learner, instructor or admin), then sign in.

## Test

```bash
cd backend && python -m pytest
cd frontend && npm test
```
