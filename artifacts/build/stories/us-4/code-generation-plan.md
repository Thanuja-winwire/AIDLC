# US-4: View all operations — code generation plan
**Goal**: Admin sees every order with status, payment state and assigned partner, and can filter by status · **Already in place**: nothing yet (US-1, US-2, US-3 are not merged into the main, so this story creates the foundation it needs at the code map's paths; the pull request merge brings overlapping files together)

## Steps
1. Foundation (shared, unlinked): backend config, database, models, schemas, security (JWT, `require_roles`), app entry point, requirements, `.env.example`; frontend package, Vite config (proxy `/api` to port 8000), entry, API client, auth context, styles, UI components, layout, README
2. Backend: `GET /api/orders?status=` returning all orders for admin/staff (customer: own only; delivery partner: 403) with `status`, `payment_state`, `customer_name` and `assigned_partner_name`; plus its tests
3. Frontend: orders list page (status filter, loading, error and empty states) wired to the API, routed in `App.jsx` for admin/staff; plus its tests
4. README `## Setup`, `## Run`, `## Test` with real commands

## Tests
`backend/tests/test_orders_api.py` → US4-AC1–3 (API: all orders with status and payment state; `?status=processing` filter; empty list) · `frontend/tests/app.test.jsx` → US4-AC1–3 (list renders rows with status and payment state; filter sends the status and shows only those; empty state shown) — each test named with its tag

## File to User Story Map
| File | Story |
|---|---|
| `backend/app/routers/orders.py` | US-4: View all operations |
| `backend/tests/test_orders_api.py` | US-4: View all operations |
| `frontend/src/pages/staff/Orders.jsx` | US-4: View all operations |
| `frontend/tests/app.test.jsx` | US-4: View all operations |

Shared foundation files (not linked, normal approval): `backend/requirements.txt`, `backend/.env.example`, `backend/app/__init__.py`, `backend/app/main.py`, `backend/app/config.py`, `backend/app/database.py`, `backend/app/security.py`, `backend/app/models.py`, `backend/app/schemas.py`, `backend/app/routers/__init__.py`, `backend/tests/conftest.py`, `frontend/package.json`, `frontend/vite.config.js`, `frontend/index.html`, `frontend/src/main.jsx`, `frontend/src/App.jsx`, `frontend/src/api.js`, `frontend/src/AuthContext.jsx`, `frontend/src/styles.css`, `frontend/src/components/ui.jsx`, `frontend/src/components/Layout.jsx`, `README.md`.

## Questions
- The code map's `GET /orders` returns `[order]` without the partner. I'll add one field, `assigned_partner_name` (from the order's delivery task, null if none), to each list item. OK? Otherwise None.
- Orders are created by US-7/US-15, so this story's tests insert orders directly into the test database.
