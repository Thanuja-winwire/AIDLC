# CRM Application

A CRM for managing customers, leads, sales pipelines, follow-up reminders, interactions and sales performance reports. Roles: **Admin** and **Sales Executive**.

- Backend: FastAPI + SQLAlchemy (`backend/`)
- Frontend: React + Vite + Tailwind (`frontend/`)

## Setup

Backend (Python 3.11+):

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
```

Frontend (Node 18+):

```bash
cd frontend
npm install
```

## Run

```bash
# Terminal 1 - API on http://localhost:8000
cd backend
uvicorn app.main:app --reload --port 8000

# Terminal 2 - UI on http://localhost:5173 (proxies /api to port 8000)
cd frontend
npm run dev
```

On first start the database is created and seeded with a default admin and the default pipeline stages. See `backend/.env.example` for the admin credentials and settings; change them for any real use.

## Test

```bash
cd backend && pytest
cd frontend && npm test
```

## Roles

- **Admin**: sees all records, manages users and pipeline stages, views all reports.
- **Sales Executive**: sees and manages only their own customers, leads, reminders and interactions.
