# US-6: Register and manage customers (FR-2) — code generation plan
**Goal**: Staff can register, search and edit customer records quickly · **Already in place**: nothing yet (US-1, US-2, US-3 are not merged into the main, so this story creates the shared foundation it needs at the code map's paths; the pull request merge brings overlapping files together).

## Steps
1. Backend foundation (shared, unlinked): `requirements.txt`, `.env.example`, config, database, `User` and `Customer` models, security (JWT, `get_current_user`, `require_roles`), app factory registering the customers router
2. Customers API: schemas (create, update, read), `/api/customers` list with `?q=` search on name, phone or email, create (409 on duplicate email), get by id, patch (409 if email clashes) — staff and admin only
3. Backend tests with in-memory DB and staff/admin/customer fixtures, one tagged test per acceptance criterion plus role and edit checks
4. Frontend foundation (shared, unlinked): `package.json` (react, router, vite, vitest, testing-library, jsdom), vite proxy `/api` → `localhost:8000`, entry, `App.jsx` routes with role guard, `api.js`, `AuthContext.jsx`, styles, UI kit, staff nav layout
5. Staff Customers screen: search box, table, register/edit form, empty, loading and error states, `data-testid` hooks; frontend tests with tagged criteria
6. README with `## Setup`, `## Run`, `## Test`

## Tests
`code/backend/tests/test_customers_api.py` → US6-AC1, US6-AC2, US6-AC3 · `code/frontend/tests/customers.test.jsx` → US6-AC1–3 at screen level (register lists a new customer, 409 message shown, phone search sends `q=987`) and empty/error states. Each test named with its tag.

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/routers/customers.py` | US-6: Register and manage customers (FR-2) |
| `code/backend/tests/test_customers_api.py` | US-6: Register and manage customers (FR-2) |
| `code/frontend/src/pages/staff/Customers.jsx` | US-6: Register and manage customers (FR-2) |
| `code/frontend/tests/customers.test.jsx` | US-6: Register and manage customers (FR-2) |

Shared foundation files, left unlinked: `code/README.md`, `code/backend/requirements.txt`, `code/backend/.env.example`, `code/backend/app/__init__.py`, `config.py`, `database.py`, `security.py`, `models.py`, `schemas.py`, `main.py`, `routers/__init__.py`, `code/backend/tests/conftest.py`, `code/frontend/package.json`, `vite.config.js`, `index.html`, `src/main.jsx`, `src/App.jsx`, `src/api.js`, `src/AuthContext.jsx`, `src/styles.css`, `src/components/ui.jsx`, `src/components/Layout.jsx`.

## Questions
- The staff sign-in screen belongs to US-1/US-14, so I won't build it here. For the screens to work, `AuthContext` reads a saved token from local storage. OK, or tell me otherwise.
