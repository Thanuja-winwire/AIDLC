# Laundry Management

FastAPI backend (`backend/`) and React + Vite frontend (`frontend/`).

## Setup

Prerequisites: Python 3.11+ and Node.js 18+.

Backend:

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # adjust values as needed
```

Frontend:

```bash
cd frontend
npm install
```

Environment variables (`backend/.env`):

```
DATABASE_URL=sqlite:///./laundry.db
SECRET_KEY=change-me-to-a-long-random-string
TOKEN_EXPIRE_MINUTES=60
ADMIN_NAME=Administrator
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=Admin@12345
CORS_ORIGINS=http://localhost:5173
```

## Run

Start both together (the frontend proxies `/api` to the backend):

```bash
# terminal 1: API on http://localhost:8000
cd backend && uvicorn app.main:app --port 8000 --reload
# terminal 2: web app on http://localhost:5173
cd frontend && npm run dev
```

On first start an Admin is seeded from `ADMIN_EMAIL` / `ADMIN_PASSWORD`
(defaults: `admin@example.com` / `Admin@12345`). Change these outside local development.

## Pickup and delivery slots

`POST /api/orders` takes `pickup_date`, `pickup_slot_id`, `delivery_date`, `delivery_slot_id`
(plus `customer_id` for staff/admin). Dates must be valid `YYYY-MM-DD`, not in the past, delivery
not before pickup, and both slots must exist and be active; otherwise it returns 400 `{detail}`.
The reusable `SlotPicker` component (`frontend/src/components/SlotPicker.jsx`) loads active slots
from `GET /api/slots?active_only=true` and reports the chosen schedule through `onChange`.

## Test

```bash
cd backend && python -m pytest --cov=app
cd frontend && npm test
```
