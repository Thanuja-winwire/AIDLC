# Laundry Management

FastAPI backend (`backend/`) and React + Vite frontend (`frontend/`).

## Create orders (US-7)

`POST /api/orders` (staff/admin only) creates a priced order with status `placed`.

Body: `customer_id`, `items[{service_id, quantity}]`, optional `pickup_date`, `pickup_slot_id`,
`delivery_date`, `delivery_slot_id`. Returns 201 with the order, items and first history row.
Returns 400 for a missing customer, no items, or an unknown/inactive service. Unit prices are
stored on each item at creation time.

## Setup

Prerequisites: Python 3.10+ and Node.js 18+ with npm.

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

Environment variables (backend, read from the process environment; defaults shown in `backend/.env.example`):

| Variable | Example | Purpose |
|---|---|---|
| `DATABASE_URL` | `sqlite:///./laundry.db` | Database connection string |
| `SECRET_KEY` | `change-me-to-a-long-random-string` | Token signing key |
| `TOKEN_EXPIRE_MINUTES` | `60` | Token lifetime in minutes |

## Run

Start both together (the frontend proxies `/api` to the backend):

```bash
# terminal 1
cd backend && uvicorn app.main:app --port 8000 --reload
# terminal 2
cd frontend && npm run dev     # http://localhost:5173
```

On first start an Admin is seeded from `ADMIN_EMAIL` / `ADMIN_PASSWORD`
(defaults: `admin@example.com` / `Admin@12345`). Change these outside local development.

## Test

```bash
cd backend && pytest --cov=app
cd frontend && npm test
```

Order tests log in as the seeded staff user from US-1 (`tests/conftest.py`).
