# Laundry Management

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
pip install -r requirements.txt
cp .env.example .env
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

Backend, at http://localhost:8000:

```bash
cd backend
uvicorn app.main:app --port 8000
```

Frontend, at http://localhost:5173 (proxies `/api` to port 8000):

```bash
cd frontend
npm run dev
```

## Test

```bash
cd backend && pytest
cd frontend && npm test
```

Backend tests use a staff token fixture in `tests/conftest.py`; real login comes from US-1 and US-14.
