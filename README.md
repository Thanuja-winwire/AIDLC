# LMS

FastAPI backend (`backend/`) and React + Vite frontend (`frontend/`).

## Setup

Prerequisites: Python 3.11+, Node.js 18+.

Backend:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
```

Environment variables (`backend/.env`):

```
DATABASE_URL=sqlite:///./lms.db
JWT_SECRET=change-me-in-production
JWT_ALGORITHM=HS256
JWT_EXPIRE_MINUTES=60
CORS_ORIGINS=http://localhost:5173
```

Frontend:

```bash
cd frontend
npm install
```

## Run

Backend (http://localhost:8000):

```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

Frontend (http://localhost:5173, `/api` is proxied to port 8000):

```bash
cd frontend
npm run dev
```

## Test

Backend:

```bash
cd backend
pytest
```

Frontend:

```bash
cd frontend
npm test
```
