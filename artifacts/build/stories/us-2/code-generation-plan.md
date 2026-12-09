# US-2: Role-based access — code generation plan
**Goal**: UI routes and API endpoints enforce roles (401 without a valid token, 403 for the wrong role, role-specific navigation) · **Already in place**: nothing yet (empty `code/`, no other story merged)

## Steps
1. Backend foundation and access control: `requirements.txt`, config, database, errors, security (JWT decode/create), minimal `User` model, `deps.py` (`get_current_user`, `require_role`), app factory in `main.py` with error handlers
2. Backend tests: probe app with one route per role area (learner, instructor, admin) checking 401 and 403 for each role
3. Frontend foundation: `package.json`, Vite (port 5173, `/api` proxy), Tailwind, `index.html`, `main.jsx`, `index.css`, `api/client.js` (token in `meridian_token`), `AuthContext` (reads the role from the token's user, exposes it)
4. Frontend role enforcement: `RequireRole` (redirects when role is wrong), role-aware `Layout` navigation (learner / instructor / admin links only), `App.jsx` route table with role-guarded areas, with tests
5. README (`## Setup`, `## Run`, `## Test`), `.gitignore`

Scope notes: no login, register or `/auth/me` endpoints (US-1) and no feature pages (other stories). Role values are lower-case `learner|instructor|admin`, as in the code map. Endpoint access guards for the other areas are applied by their own stories using `require_role`.

## Tests
`backend/tests/test_rbac.py` → US2-AC1 (no token / invalid token / expired token → 401; each wrong role → 403 for learner, instructor and admin areas; right role → 200) · `frontend/tests/rbac.test.jsx` → US2-AC2 (navigation per role, `RequireRole` blocks wrong roles) — each test named with its tag

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/core/deps.py` | US-2: Role-based access |
| `code/backend/tests/test_rbac.py` | US-2: Role-based access |
| `code/frontend/src/auth/RequireRole.jsx` | US-2: Role-based access |
| `code/frontend/src/components/Layout.jsx` | US-2: Role-based access |
| `code/frontend/tests/rbac.test.jsx` | US-2: Role-based access |

Shared foundation files, deliberately unlinked: `backend/requirements.txt`, `backend/app/__init__.py`, `backend/app/main.py`, `backend/app/core/{__init__,config,database,security,errors}.py`, `backend/app/models.py`, `backend/tests/conftest.py`, `frontend/package.json`, `vite.config.js`, `tailwind.config.js`, `postcss.config.js`, `index.html`, `src/main.jsx`, `src/App.jsx`, `src/index.css`, `src/api/client.js`, `src/auth/AuthContext.jsx`, `README.md`, `.gitignore`.

## Questions
None
