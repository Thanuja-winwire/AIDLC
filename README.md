# Expense Tracker

FastAPI backend + React (Vite, Tailwind) frontend.

## Setup
```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # set JWT_SECRET

cd ../frontend
npm install
```

## Run
```bash
# terminal 1 — API on http://localhost:8000
cd backend && uvicorn app.main:app --reload --port 8000

# terminal 2 — UI on http://localhost:5173 (proxies /api to port 8000)
cd frontend && npm run dev
```

## Test
```bash
cd backend && pytest
cd frontend && npm test
```
