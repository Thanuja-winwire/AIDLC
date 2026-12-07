# LearnHub LMS

FastAPI backend (port 8000) and React + Vite + Tailwind frontend (port 5173).

## Setup
```bash
# backend
cd code/backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env

# frontend
cd code/frontend
npm install
```

Environment variables (`backend/.env`):

```
DATABASE_URL=sqlite:///./lms.db
SECRET_KEY=change-me-in-production
STORAGE_DIR=./storage
CORS_ORIGINS=http://localhost:5173
```

## Run
```bash
# terminal 1 - API on http://localhost:8000
cd code/backend && uvicorn app.main:app --reload --port 8000

# terminal 2 - web app on http://localhost:5173 (proxies /api to port 8000)
cd code/frontend && npm run dev
```

## Test
```bash
cd code/backend && pytest
cd code/frontend && npm test
```
