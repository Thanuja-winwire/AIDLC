# Laundry Management

FastAPI backend (`backend/`) and React + Vite + Tailwind frontend (`frontend/`).

## Setup
```bash
cd backend && python -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt
cd ../frontend && npm install
```

## Run
```bash
# terminal 1 (API on :8000, tables are created at startup)
cd backend && uvicorn app.main:app --reload --port 8000
# terminal 2 (UI on :5173, /api is proxied to :8000)
cd frontend && npm run dev
```

Optional backend settings (env prefix `LAUNDRY_`): `LAUNDRY_DATABASE_URL`, `LAUNDRY_JWT_SECRET`, `LAUNDRY_CORS_ORIGINS`.
Set `LAUNDRY_JWT_SECRET` to a strong value outside local development.

The order form loads services from `GET /api/services?active_only=true`.

## Test
```bash
cd backend && pytest
cd frontend && npm test
```

## API reference: authentication (US-1)

| Method | Path | Notes |
|---|---|---|
| POST | `/api/auth/register` | Register a customer account (201; 409 duplicate email) |
| POST | `/api/auth/login` | Returns `access_token` and `user` (401 on bad credentials) |
| GET | `/api/auth/me` | The signed-in user (401 without a valid token) |

## API reference: place an order (US-2)

| Method | Path | Notes |
|---|---|---|
| POST | `/api/orders` | Customer only (403 otherwise). 201 with the order, items, slots and total; 400 for an invalid slot, quantity or service. The customer is taken from the login. The delivery slot must be on a later date, or the same date with a later window (Morning, Afternoon, Evening). The order form is at `/orders/new`. |

## API reference: submit feedback (US-4)

| Method | Path | Notes |
|---|---|---|
| POST | `/api/orders/{id}/feedback` | Customer only. Body `{ "rating": 1-5, "comment": "optional" }` returns 201 with the saved feedback. 404 order missing or not yours; 409 order not Delivered or feedback already submitted; 422 rating outside 1-5. The form is at `/orders/:id/feedback`. |

## API reference: user management (US-8)

All `/api/users` endpoints are **admin only** (401 without a valid token, 403 for any other role).

| Method | Path | Notes |
|---|---|---|
| POST | `/api/users` | Create a `staff` or `delivery_partner` account (201; 409 duplicate email; 422 for any other role) |
| PATCH | `/api/users/{id}` | `{"is_active": bool}` activate/deactivate (404 unknown or non-managed user) |
| GET | `/api/users?role=` | List staff and delivery partners, optionally filtered by role |

Deactivated users are rejected with 401 on every authenticated request. The admin screen is at `/admin/users`.
