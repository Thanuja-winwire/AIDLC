# Learning Platform

## Setup

Backend:
```
cd code/backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
```

Frontend:
```
cd code/frontend
npm install
```

## Run

Backend (default port 8000):
```
cd code/backend
uvicorn app.main:app --reload --port 8000
```

Frontend (Vite dev server, proxies `/api` to the backend):
```
cd code/frontend
npm run dev
```

Learner pages: `/my-courses` (dashboard with progress) and `/learn/:courseId` (read lessons, mark complete).

## Test

```
cd code/backend && pytest
cd code/frontend && npx vitest run
```
