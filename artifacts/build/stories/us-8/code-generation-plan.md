# US-8: Update order status (FR-5) — code generation plan
**Goal**: Staff move an order through a validated status flow, with who and when stored in history · **Already in place**: nothing yet in this story's view (US-1, US-2, US-3 are not merged; built independently from the main, shared foundation files are created at the code-map paths and merged by the pull request)

## Steps
1. Backend foundation — config, database, models (orders, order_status_history, users, customers), schemas, security (JWT + staff/admin role guard), app entry, requirements, `.env.example`
2. Status logic and API — `status_service.py` (allowed transitions, cancel only before Processing, history row with user and UTC time) and `POST /api/orders/{id}/status` in `orders.py` (400 on invalid move, 404 unknown order); order detail returns `history`
3. Frontend — shared foundation (package manifest, Vite config with `/api` proxy, entry, routes, API client, auth state, styles, UI components, layout) and the staff order detail page with a status control (valid next steps only) and history list
4. Tests and README — backend tests, frontend test, `## Setup` / `## Run` / `## Test` in README

## Tests
`backend/tests/test_status_api.py` → US8-AC1, US8-AC2, US8-AC3 (each test named with its tag) · `frontend/tests/app.test.jsx` → renders the order detail status control and history (loads every frontend file this story changes)

## File to User Story Map
| File | Story |
|---|---|
| `backend/app/services/status_service.py` | US-8: Update order status (FR-5) |
| `backend/app/services/__init__.py` | US-8: Update order status (FR-5) |
| `backend/app/routers/orders.py` | US-8: Update order status (FR-5) |
| `backend/tests/test_status_api.py` | US-8: Update order status (FR-5) |
| `frontend/src/pages/staff/OrderDetail.jsx` | US-8: Update order status (FR-5) |
| `frontend/tests/app.test.jsx` | US-8: Update order status (FR-5) |

Shared foundation files (left unlinked, created once at code-map paths): `backend/requirements.txt`, `backend/.env.example`, `backend/app/__init__.py`, `backend/app/main.py`, `backend/app/config.py`, `backend/app/database.py`, `backend/app/security.py`, `backend/app/models.py`, `backend/app/schemas.py`, `backend/app/routers/__init__.py`, `backend/tests/conftest.py`, `frontend/package.json`, `frontend/vite.config.js`, `frontend/index.html`, `frontend/src/main.jsx`, `frontend/src/App.jsx`, `frontend/src/api.js`, `frontend/src/AuthContext.jsx`, `frontend/src/styles.css`, `frontend/src/components/ui.jsx`, `frontend/src/components/Layout.jsx`, `README.md`.

## Questions
None. Not building other stories' features: order creation (US-7), customer pages, payments, tasks, and the delivery-partner status updates (US-13) are left out; this story's tests create orders directly in the test database.
