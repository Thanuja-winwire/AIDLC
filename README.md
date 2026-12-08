# Order Management

FastAPI backend (`backend/`) and React + Vite + Tailwind frontend (`frontend/`).

## Setup

Backend (Python 3.11+):

```
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
```

Frontend (Node 18+):

```
cd frontend
npm install
```

## Run

Start both together. The frontend dev server proxies `/api` to the backend on port 8000.

```
# terminal 1
cd backend && uvicorn app.main:app --port 8000 --reload

# terminal 2
cd frontend && npm run dev     # http://localhost:5173
```

Optional backend settings (env prefix `APP_`): `APP_DATABASE_URL`, `APP_SECRET_KEY`, `APP_CORS_ORIGINS`.
Set `APP_SECRET_KEY` to a strong value outside local development.

## Test

```
cd backend && python -m pytest
cd frontend && npm test
```
