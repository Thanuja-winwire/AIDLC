# US-14: Register, log in and manage profile — code generation plan
**Goal**: Customers have secure accounts (register, log in, edit own profile) · **Already in place**: nothing yet (only README, `.github`, empty `backend/` and `frontend/` folders on the main). US-4, US-5, US-6, US-8, US-10 are not merged, so this story is built independently from the main; the pull request merge brings overlapping shared files together.

## Steps
1. Backend foundation — config, database, security (hash, JWT, current user), `users` and `customers` models, auth/profile schemas, app entry, requirements, `.env.example`
2. Backend API — `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `GET`/`PATCH /api/customers/me` only (other `/customers` routes belong to US-6), with tests
3. Frontend — Vite/React foundation (manifest, config with `/api` proxy, entry, routing, API client, auth state, styles, shared UI, layout), Login, Register and Profile pages, with tests
4. README — keep `## Setup`, `## Run`, `## Test` with real commands

## Tests
`backend/tests/test_auth_api.py` → US14-AC1, US14-AC2, US14-AC3 (each test named with its tag) · `frontend/tests/app.test.jsx` → renders Login, Register, Profile and checks their behaviour (loads all new frontend source files)

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/routers/auth.py` | US-14: Register, log in and manage profile |
| `code/backend/app/routers/customers.py` | US-14: Register, log in and manage profile |
| `code/backend/tests/test_auth_api.py` | US-14: Register, log in and manage profile |
| `code/frontend/src/pages/Login.jsx` | US-14: Register, log in and manage profile |
| `code/frontend/src/pages/Register.jsx` | US-14: Register, log in and manage profile |
| `code/frontend/src/pages/customer/Profile.jsx` | US-14: Register, log in and manage profile |
| `code/frontend/tests/app.test.jsx` | US-14: Register, log in and manage profile |

Shared foundation files (not linked to a story, normal approval): `backend/requirements.txt`, `backend/.env.example`, `backend/app/__init__.py`, `backend/app/main.py`, `backend/app/config.py`, `backend/app/database.py`, `backend/app/security.py`, `backend/app/models.py`, `backend/app/schemas.py`, `backend/app/routers/__init__.py`, `backend/tests/conftest.py`, `frontend/package.json`, `frontend/vite.config.js`, `frontend/index.html`, `frontend/src/main.jsx`, `frontend/src/App.jsx`, `frontend/src/api.js`, `frontend/src/AuthContext.jsx`, `frontend/src/styles.css`, `frontend/src/components/ui.jsx`, `frontend/src/components/Layout.jsx`, `README.md`. All paths follow `design/app-architecture/code-map.md`; `models.py` and `schemas.py` hold only `users`/`customers` and auth/profile schemas for now.

## Questions
None
