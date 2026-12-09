# US-1: Register and sign in — code generation plan
**Goal**: Visitors can register with email, password and role, sign in and hold a token session with a role · **Already in place**: nothing yet (this story creates the project foundation at the code-map paths)

## Steps
1. [x] Backend foundation (shared, unlinked): `requirements.txt`, `app/__init__.py`, `core/` (config, database, security with bcrypt + JWT, deps `get_current_user`/`require_role`, errors → `{detail}`), `models.py` (all code-map tables), `main.py` (CORS, `/api` prefix, error handlers, create tables), `tests/conftest.py`
2. [x] Auth API: `POST /api/auth/register` (201, 409 duplicate email, 422 invalid input), `POST /api/auth/login` (token + user; 401 wrong credentials or deactivated account), `GET /api/auth/me`; bcrypt-hashed passwords
3. [x] Frontend (register and sign-in slice): Vite/Tailwind foundation, API client (`meridian_token`, error parsing), `AuthContext`, `RequireRole`, ui components (Button, Input, Card, Spinner, ErrorState), minimal `Layout` (name, role, sign out), `Login.jsx`, `Register.jsx`, `App.jsx` routes (`/login`, `/register`, signed-in landing at `/`), styled to the enterprise baseline with loading, error and focus states and `data-testid`s
4. [x] Tests and docs: backend tests tagged US1-AC1–3, frontend vitest tests for Login/Register/AuthContext/client, root `README.md` (`## Setup`, `## Run`, `## Test`), `.gitignore`, backend/frontend READMEs

## Tests
`code/backend/tests/test_auth_api.py` → US1-AC1, US1-AC2, US1-AC3 (named `test_us1_ac<k>_…`) · `code/frontend/tests/auth.test.jsx` → form behaviour for register/sign-in (supports US1-AC1–3 in the UI; tagged `US1-AC<k>:`)

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/auth/__init__.py` | US-1: Register and sign in |
| `code/backend/app/auth/router.py` | US-1: Register and sign in |
| `code/backend/app/auth/service.py` | US-1: Register and sign in |
| `code/backend/app/auth/schemas.py` | US-1: Register and sign in |
| `code/backend/app/core/deps.py` | US-1: Register and sign in |
| `code/backend/tests/test_auth_api.py` | US-1: Register and sign in |
| `code/frontend/src/pages/Login.jsx` | US-1: Register and sign in |
| `code/frontend/src/pages/Register.jsx` | US-1: Register and sign in |
| `code/frontend/src/auth/RequireRole.jsx` | US-1: Register and sign in |
| `code/frontend/src/components/Layout.jsx` | US-1: Register and sign in |
| `code/frontend/tests/auth.test.jsx` | US-1: Register and sign in |

Shared/foundation files (not linked to a story, normal approval): backend `requirements.txt`, `app/__init__.py`, `app/main.py`, `app/models.py`, `app/core/*`, `tests/conftest.py`, `README.md`; frontend `package.json`, `vite.config.js`, `tailwind.config.js`, `postcss.config.js`, `index.html`, `src/main.jsx`, `src/App.jsx`, `src/index.css`, `src/api/*`, `src/auth/*`, `src/components/*`, `tests/setup.js`, `README.md`; root `README.md`, `.gitignore`.

## Questions
None. Role is self-selected among learner | instructor | admin per the story; the admin user-management screens and role-based route guarding beyond a basic `RequireRole` helper belong to US-02 and US-11.
