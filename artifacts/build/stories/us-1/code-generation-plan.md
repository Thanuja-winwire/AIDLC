# US-1: Manage users and roles — code generation plan
**Goal**: Admin controls who can access the system and with which role. · **Already in place**: nothing yet (first story; creates the shared backend and frontend foundation at the code-map paths)

## Steps
1. Backend foundation — config, database, models (users table), schemas, security (password hashing, JWT, `require_roles`), app entry, `requirements.txt`, `.env.example`, seeded admin on startup
2. Backend user management — `/api/users` (GET list, POST create Staff/Delivery Partner, PATCH activate/deactivate), Admin-only server-side; login checks `is_active` (deactivated → 403); minimal `/api/auth/login` and `/api/auth/me` so created users can log in
3. Frontend — Vite/React foundation (manifest, config with `/api` proxy, entry, routing with role guards, API client, auth context, layout, styles, UI components), Login page, Admin Users page (list, create form, activate/deactivate)
4. Tests and README — tagged tests, frontend component tests, README with Setup / Run / Test

## Tests
`backend/tests/test_users_api.py` → US1-AC1, US1-AC2, US1-AC3 · `frontend/tests/app.test.jsx` → renders Login and Admin Users page (coverage of frontend files) · `backend/tests/conftest.py` → shared fixtures (test client, in-memory DB, admin/staff users)

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/routers/users.py` | US-1: Manage users and roles |
| `code/backend/tests/test_users_api.py` | US-1: Manage users and roles |
| `code/frontend/src/pages/admin/Users.jsx` | US-1: Manage users and roles |
| `code/frontend/tests/app.test.jsx` | US-1: Manage users and roles |

Shared/foundation files (not linked to a story, normal approval): `backend/requirements.txt`, `backend/.env.example`, `backend/app/__init__.py`, `config.py`, `database.py`, `security.py`, `models.py` (users model only), `schemas.py` (user/auth schemas only), `main.py`, `routers/__init__.py`, `routers/auth.py` (login + me only), `backend/tests/conftest.py`, `frontend/package.json`, `vite.config.js`, `index.html`, `src/main.jsx`, `App.jsx`, `api.js`, `AuthContext.jsx`, `styles.css`, `components/ui.jsx`, `components/Layout.jsx`, `pages/Login.jsx`, `code/README.md`.

## Questions
- `/auth/login` and `/auth/me` belong to US-14's area, but AC1 ("that user can log in") can't be proven without them. I'll add only those two endpoints plus the Login page as shared files; registration and profile stay with US-14. Tell me if you'd rather not.
