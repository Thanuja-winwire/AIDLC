# US-2: Manage service catalog and pricing — code generation plan
**Goal**: Admin maintains a priced service catalog without affecting existing orders · **Already in place**: nothing yet (empty code tree) — foundation files are created at the code-map paths as shared, unlinked files.

## Steps
1. [x] Backend foundation — config, database, models (services, plus orders/order_items so price snapshots can be tested), schemas, JWT security with `require_roles`, app entry point, requirements, `.env.example`
2. [ ] Services API — `GET/POST /api/services`, `PATCH /api/services/{id}` in `routers/services.py`; price must be > 0 (400), `active_only` filter, price stored on order items so edits never change existing orders
3. [ ] Backend tests — tagged tests for every criterion
4. [ ] Frontend — Vite/React foundation (manifest, config, entry, routing, API client, auth state, layout, styles, UI kit) and the admin Catalog screen (list, add, edit, activate/deactivate; loading, empty and error states) with tests
5. [ ] README — `## Setup`, `## Run`, `## Test`

## Tests
`backend/tests/test_services_api.py` → US2-AC1–4 · `frontend/tests/catalog.test.jsx` → Catalog screen states and save (supports US2-AC1/AC3 in the UI)

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/routers/services.py` | US-2: Manage service catalog and pricing |
| `code/backend/tests/test_services_api.py` | US-2: Manage service catalog and pricing |
| `code/frontend/src/pages/admin/Catalog.jsx` | US-2: Manage service catalog and pricing |
| `code/frontend/tests/catalog.test.jsx` | US-2: Manage service catalog and pricing |

Shared foundation files (unlinked, normal approval): `backend/requirements.txt`, `backend/.env.example`, `backend/app/__init__.py`, `config.py`, `database.py`, `security.py`, `models.py`, `schemas.py`, `main.py`, `routers/__init__.py`, `backend/tests/conftest.py`, `frontend/package.json`, `vite.config.js`, `index.html`, `src/main.jsx`, `src/App.jsx`, `src/api.js`, `src/AuthContext.jsx`, `src/styles.css`, `src/components/ui.jsx`, `src/components/Layout.jsx`, `README.md`.

## Questions
- Login (`/api/auth/login`, the Login page) belongs to US-14/US-1, so this story does not build it. Tests authenticate with tokens made directly from `security.py`; in the running app the Catalog needs an admin token from that story. Is that OK?
  A) Yes, keep login out of this story · B) Add a minimal login here · C) Other
  — Answered: A
