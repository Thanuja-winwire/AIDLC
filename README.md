# Laundry Management

FastAPI backend and React (Vite) frontend. This story adds order status updates with history.

## Setup
```
cd backend && python -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt
cp .env.example .env
cd ../frontend && npm install
```

## Run
```
# backend (http://localhost:8000)
cd backend && uvicorn app.main:app --reload --port 8000
# frontend (http://localhost:5173, proxies /api to the backend)
cd frontend && npm run dev
```

## Test
```
cd backend && pytest
cd frontend && npm test
```
