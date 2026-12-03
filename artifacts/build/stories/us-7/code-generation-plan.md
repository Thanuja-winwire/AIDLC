# US-7: Create orders — code generation plan
**Goal**: Staff can create priced orders on behalf of customers. · **Already in place**: the main has nothing yet. US-1 (foundation: config, database, security, app entry, frontend shell) is not merged, so I build this story independently and create what it needs at the code-map paths; the pull-request merge brings overlapping files together.

## Steps
1. Backend data and schemas — `customers`, `services`, `orders`, `order_items`, `order_status_history` models and order schemas, added to the shared `models.py` / `schemas.py` at the code-map columns; foundation files created only if missing
2. Order creation API — `POST /api/orders` (staff/admin) in `routers/orders.py` + `services/order_service.py`: needs `customer_id` and at least one item (else 400), rejects inactive or unknown services (400), stores the unit price on each item, computes line totals and order total, sets status `placed`, writes the first history row; registered in `main.py`
3. Frontend order form — staff page `pages/staff/Orders.jsx` with customer picker, service and quantity rows, live total, submit and error/empty/loading states; route and API call wired to the exact `/api/orders` contract
4. Tests and README — tagged backend tests, a form test that loads the page, README Setup / Run / Test kept complete

## Tests
`backend/tests/test_orders_api.py` → US7-AC1, US7-AC2, US7-AC3 · `frontend/tests/orders.test.jsx` → order form live total and submit (covers `Orders.jsx`)

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/routers/orders.py` | US-7: Create orders (FR-4) |
| `code/backend/app/services/order_service.py` | US-7: Create orders (FR-4) |
| `code/backend/tests/test_orders_api.py` | US-7: Create orders (FR-4) |
| `code/frontend/src/pages/staff/Orders.jsx` | US-7: Create orders (FR-4) |
| `code/frontend/tests/orders.test.jsx` | US-7: Create orders (FR-4) |

Shared/foundation files (not linked, normal approval; created only if missing, order-related parts only): `backend/requirements.txt`, `backend/.env.example`, `backend/app/__init__.py`, `config.py`, `database.py`, `security.py`, `models.py`, `schemas.py`, `main.py`, `routers/__init__.py`, `services/__init__.py`, `backend/tests/conftest.py`, `frontend/package.json`, `vite.config.js`, `index.html`, `src/main.jsx`, `App.jsx`, `api.js`, `AuthContext.jsx`, `styles.css`, `components/ui.jsx`, `components/Layout.jsx`, `code/README.md`.

## Questions
- The code map gives staff only one page, `staff/Orders.jsx`, which US-4/US-8 may also use for lists and status. I'll put just the create-order form there and no list or status controls. Tell me if you'd prefer a separate file.
- `pickup_date`/`delivery_date` and slots are in the POST body in the map but belong to US-16; I'll accept them as optional and store them, with no slot pickers or validation here.
- No login is built in this story; tests use a staff token fixture in `conftest.py`, and the real login comes from US-1/US-14.
