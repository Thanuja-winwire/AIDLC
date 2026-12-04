# US-1: Register and Login — code generation plan
**Goal**: Alex has a private account (register, log in, log out) and every data endpoint requires a valid token · **Already in place**: nothing yet (first story, so it creates the shared foundation at the code-map paths)

## Steps
1. Backend foundation — config, database, `User` model (plus the table definitions the code map assigns to later stories' tables are NOT added), requirements, `.env.example`
2. Backend auth — password hashing, expiring JWT, `get_current_user` (401 on missing, invalid or expired token), `/api/auth/register`, `/login`, `/me`; FastAPI app with CORS
3. Backend tests — tagged tests for AC1–AC6
4. Frontend foundation — package manifest, Vite (proxy `/api` → 8000), Tailwind, entry, routes with protected route, API client (clears token and redirects to login on 401), auth context (login, register, logout), layout, UI kit
5. Frontend pages — Register and Login pages (inline messages: "Email already registered", min-length, "Invalid email or password"), logout button in layout, with tests
6. Docs — README with Setup / Run / Test, `.gitignore`

## Tests
`backend/tests/test_auth_api.py` → US1-AC1, AC2, AC3, AC4, AC5, AC6 (each test named `test_us1_acN_…`) · `frontend/tests/auth.test.jsx` → US1-AC2–AC5 UI behaviour (named `US1-ACN: …`) · `frontend/tests/client.test.js` → US1-AC5 (401 clears token and redirects to login)

## File to User Story Map
| File | Story |
|---|---|
| `backend/app/routers/auth.py` | US-1: Register and Login |
| `backend/app/services/auth_service.py` | US-1: Register and Login |
| `backend/app/security.py` | US-1: Register and Login |
| `backend/app/schemas.py` | US-1: Register and Login |
| `backend/tests/test_auth_api.py` | US-1: Register and Login |
| `backend/tests/conftest.py` | US-1: Register and Login |
| `frontend/src/pages/LoginPage.jsx` | US-1: Register and Login |
| `frontend/src/pages/RegisterPage.jsx` | US-1: Register and Login |
| `frontend/src/context/AuthContext.jsx` | US-1: Register and Login |
| `frontend/tests/auth.test.jsx` | US-1: Register and Login |
| `frontend/tests/client.test.js` | US-1: Register and Login |

Shared foundation files (not linked to a story): `backend/requirements.txt`, `backend/.env.example`, `backend/app/__init__.py`, `backend/app/main.py`, `backend/app/config.py`, `backend/app/database.py`, `backend/app/models.py`, `backend/app/routers/__init__.py`, `backend/app/services/__init__.py`, `frontend/package.json`, `frontend/index.html`, `frontend/vite.config.js`, `frontend/tailwind.config.js`, `frontend/postcss.config.js`, `frontend/src/main.jsx`, `frontend/src/index.css`, `frontend/src/App.jsx`, `frontend/src/api/client.js`, `frontend/src/components/Layout.jsx`, `frontend/src/components/ui.jsx`, `README.md`, `.gitignore`.
(All paths are under `code/`.)

## Questions
1. **AC6 (user B can't read/modify user A's expenses)** needs expense endpoints, which belong to US-3. Proposal: this story adds the `Expense` model (shared, in `models.py`) and proves AC6 with a test-only owner-scoped route registered in the test setup (`conftest.py`) that uses `get_current_user` exactly as US-3's real endpoints will; US-3 then adds the real `/api/expenses` routes with the same ownership check. Reply if you'd rather build a minimal `GET /api/expenses/{id}` here.
2. The `PasswordResetToken` model is US-2's; I will leave it out of `models.py` here (US-2 adds it).
