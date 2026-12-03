# Laundry Management

FastAPI backend (`backend/`) and React + Vite frontend (`frontend/`).

## Setup

Backend:

```bash
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env   # adjust values as needed
```

Frontend:

```bash
cd frontend
npm install
```

## Run

Start both together (the frontend proxies `/api` to the backend):

```bash
# terminal 1 - API on http://localhost:8000
cd backend && uvicorn app.main:app --port 8000 --reload
# terminal 2 - UI on http://localhost:5173
cd frontend && npm run dev
```

On first start an Admin is seeded from `ADMIN_EMAIL` / `ADMIN_PASSWORD`
(defaults: `admin@example.com` / `Admin@12345`). Change these outside local development.

The admin Service Catalog is at `/admin/catalog`; the API is `/api/services`.

## Test

```bash
cd backend && pytest --cov=app
cd frontend && npm test
```
