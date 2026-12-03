# Laundry Management App

FastAPI backend (`backend/`) and React + Vite frontend (`frontend/`).

## Setup
```
cd backend && python -m venv .venv && . .venv/bin/activate && pip install -r requirements.txt
cp .env.example .env
cd ../frontend && npm install
```

## Run
```
cd backend && uvicorn app.main:app --reload --port 8000
cd frontend && npm run dev     # http://localhost:5173, proxies /api to port 8000
```

## Test
```
cd backend && pytest
cd frontend && npm test
```
