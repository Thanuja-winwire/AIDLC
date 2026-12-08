# Laundry Management

FastAPI backend (`backend/`) and React + Vite + Tailwind frontend (`frontend/`).

## Setup
```bash
cd backend && python -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt
cd ../frontend && npm install
```

## Run
```bash
# terminal 1 (API on :8000, tables are created at startup)
cd backend && uvicorn app.main:app --reload --port 8000
# terminal 2 (UI on :5173, /api is proxied to :8000)
cd frontend && npm run dev
```

## Test
```bash
cd backend && pytest
cd frontend && npm test
```
