# US-1: Register, log in and log out — code generation plan
**Goal**: Alex can securely create an account, log in and out, and only reach their own data · **Already in place**: nothing yet (first story — creates the backend and frontend foundations at the code-map paths)

## Steps
1. [ ] Backend foundation: requirements, env example, config, database, `User` model, schemas, app factory (CORS with credentials, table creation), categories-free
2. [ ] Backend auth: password hashing (bcrypt), JWT in HttpOnly `access_token` cookie, `get_current_user`, `auth_service`, `/api/auth/register|login|logout|me`, with backend tests
3. [ ] Frontend foundation and auth screens: Vite/React/Tailwind setup, API client (`credentials: "include"`), `AuthContext`, `ProtectedRoute` and routes in `App.jsx`, `Layout` (email + Log out), shared `ui.jsx` pieces, styled `LoginPage` / `RegisterPage` with loading and error states, with Vitest tests
4. [ ] README (`## Setup`, `## Run`, `## Test`) and `.gitignore`

## Tests
`backend/tests/test_auth_api.py` → US1-AC1, AC2, AC3, AC4, AC5 (each test named `test_us1_acN_…`)
`frontend/tests/auth.test.jsx` → US1-AC3 / AC4 / AC5 UI behaviour (client, AuthContext, ProtectedRoute, pages, Layout, ui, App, main — each test named `US1-ACn: …`)

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/services/auth_service.py` | US-1: Register, log in and log out |
| `code/backend/app/routers/auth.py` | US-1: Register, log in and log out |
| `code/backend/tests/test_auth_api.py` | US-1: Register, log in and log out |
| `code/frontend/src/pages/LoginPage.jsx` | US-1: Register, log in and log out |
| `code/frontend/src/pages/RegisterPage.jsx` | US-1: Register, log in and log out |
| `code/frontend/src/context/AuthContext.jsx` | US-1: Register, log in and log out |
| `code/frontend/tests/auth.test.jsx` | US-1: Register, log in and log out |

Shared foundation files (not linked to a story, normal approval): `backend/requirements.txt`, `backend/.env.example`, `backend/app/__init__.py`, `app/main.py`, `app/config.py`, `app/database.py`, `app/security.py`, `app/models.py` (User only), `app/schemas.py` (auth schemas only), `app/services/__init__.py`, `app/routers/__init__.py`, `backend/tests/conftest.py`, `frontend/package.json`, `vite.config.js`, `index.html`, `tailwind.config.js`, `postcss.config.js`, `src/main.jsx`, `src/App.jsx`, `src/index.css`, `src/api/client.js`, `src/components/Layout.jsx`, `src/components/ui.jsx`, `README.md`, `.gitignore`.

## Questions
- Other stories own the Expense model, expense/summary/categories routers and the Dashboard/Transactions pages, so I won't build them. After login, `App.jsx` will show a simple "Signed in" placeholder at `/` inside the protected layout until US-4/US-5 add their pages — OK?
