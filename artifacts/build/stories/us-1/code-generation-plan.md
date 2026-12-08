# US-1: Register and log in — code generation plan
**Goal**: A visitor can create a Customer account and sign in to a Customer home view · **Already in place**: nothing yet (`code/` holds only a README). US-7 and US-9 are not merged, so this story builds from the main and its own requirements, creating the shared foundation at the paths used by the US-3 / US-7 plans (AI-DLC merges duplicates). Layout follows `design/app-architecture/app-architecture.md`: `code/backend/app/{core,models,schemas,routers,services}`, `code/frontend/src/{api,auth,components,pages,hooks}`.

## Steps
1. Backend foundation (shared, unlinked, created only if missing): config, DB session (tables created at startup), password hashing and JWT helpers, `get_current_user` / `require_role` dependencies, `User` model, `main.py` with the `/api` router, `requirements.txt` (incl. `httpx`, `pytest`), `conftest.py`
2. Auth logic and API: `auth_service` (`register_customer`, `authenticate`), schemas, routes `POST /api/auth/register` (201, role forced to customer, duplicate email → 409), `POST /api/auth/login` (returns `{access_token, user}`, wrong credentials → 401), `GET /api/auth/me`; passwords stored hashed; OpenAPI summaries and response codes documented
3. Backend tests (US1-AC1–3)
4. Frontend: Vite + React + Tailwind foundation if missing (package manifest, config with `/api` dev proxy to the backend port, entry, routing, API client, auth context, layout, styles), pages `/login`, `/register` and a Customer home view at `/` (role-guarded; shows name and a sign-out), with loading, error and field-validation states; vitest tests
5. README `## Setup`, `## Run`, `## Test` for both units

## Tests
`code/backend/tests/test_us1_auth.py` → US1-AC1, US1-AC2, US1-AC3 · `code/frontend/src/__tests__/LoginPage.test.jsx`, `RegisterPage.test.jsx`, `HomePage.test.jsx` → page coverage (submit, error, redirect)

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/models/user.py` | US-1: Register and log in |
| `code/backend/app/schemas/auth.py` | US-1: Register and log in |
| `code/backend/app/services/auth_service.py` | US-1: Register and log in |
| `code/backend/app/routers/auth.py` | US-1: Register and log in |
| `code/backend/tests/test_us1_auth.py` | US-1: Register and log in |
| `code/frontend/src/pages/LoginPage.jsx` | US-1: Register and log in |
| `code/frontend/src/pages/RegisterPage.jsx` | US-1: Register and log in |
| `code/frontend/src/pages/HomePage.jsx` | US-1: Register and log in |
| `code/frontend/src/__tests__/LoginPage.test.jsx` | US-1: Register and log in |
| `code/frontend/src/__tests__/RegisterPage.test.jsx` | US-1: Register and log in |
| `code/frontend/src/__tests__/HomePage.test.jsx` | US-1: Register and log in |

Shared foundation files (not linked to a story, normal approval, created only if missing): `code/backend/requirements.txt`, `code/backend/app/main.py`, `code/backend/app/core/{config,database,security,deps}.py`, `code/backend/app/models/__init__.py`, `code/backend/tests/conftest.py`, `code/frontend/{package.json,vite.config.js,index.html,tailwind.config.js,postcss.config.js}`, `code/frontend/src/{main.jsx,App.jsx,index.css}`, `code/frontend/src/api/client.js`, `code/frontend/src/auth/AuthContext.jsx`, `code/frontend/src/components/Layout.jsx`, `code/README.md`.

## Questions
- **Scope**: staff/partner/admin account creation and activation (`/users`, US-8) and all other stories' screens are not built here; only register, login, `/auth/me` and the Customer home. OK?
- **Home view**: the Customer home at `/` is a simple welcome with name and sign-out (links to orders arrive with US-2/US-3). OK?
