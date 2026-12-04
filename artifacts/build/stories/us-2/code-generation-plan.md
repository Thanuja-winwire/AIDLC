# US-2: Password Reset — code generation plan
**Goal**: Alex can set a new password via a secure, single-use, 1-hour link · **Already in place**: nothing yet (empty code tree on the main; foundation is created here at the code-map paths)

## Steps
1. [x] Backend foundation (shared, unlinked): `requirements.txt`, `.env.example`, `config.py`, `database.py`, `models.py` (User, PasswordResetToken), `schemas.py`, `security.py` (bcrypt hashing, token hashing), `main.py` app factory + CORS
2. [x] Reset logic and API: `email_service.py` (SMTP send, or log link to console when SMTP is not set), `auth_service.py` (request reset, reset password), `routers/auth.py` (`POST /api/auth/forgot-password`, `POST /api/auth/reset-password`) with backend tests
3. [ ] Frontend: package/build/test foundation (shared, unlinked), `api/client.js`, `ForgotPasswordPage.jsx`, `ResetPasswordPage.jsx`, routes in `App.jsx`/`main.jsx`, `index.css`/`ui.jsx` styling basics, with component tests
4. [ ] `README.md` (Setup / Run / Test), `.gitignore`

## Design notes
- Token: random URL-safe string; only its SHA-256 hash is stored in `password_reset_tokens` (`token_hash`, `expires_at`, `used`); valid 1 hour, single use.
- Forgot-password always returns the same neutral 200 `{detail}` for known and unknown emails (AC2).
- Reset-password: new password min 8 chars; expired or used/unknown token → 400 `{detail}` with a clear message (AC4); success marks the token used and updates `password_hash` (AC3).
- Reset link: `{FRONTEND_ORIGIN}/reset-password?token=...`.
- Only the password-reset endpoints are built in the auth router; register/login/me belong to US-1. For AC3's "then log in" the backend test verifies the new password via the stored hash with `security.verify_password`, not a login endpoint.

## Tests
`backend/tests/test_auth_api.py` → US2-AC1–4 · `frontend/tests/forgotPassword.test.jsx` → US2-AC1–2 · `frontend/tests/resetPassword.test.jsx` → US2-AC3–4 (each test named with its tag)

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/routers/auth.py` | US-2: Password Reset |
| `code/backend/app/services/auth_service.py` | US-2: Password Reset |
| `code/backend/app/services/email_service.py` | US-2: Password Reset |
| `code/backend/app/schemas.py` | US-2: Password Reset |
| `code/backend/app/security.py` | US-2: Password Reset |
| `code/backend/tests/test_auth_api.py` | US-2: Password Reset |
| `code/frontend/src/pages/ForgotPasswordPage.jsx` | US-2: Password Reset |
| `code/frontend/src/pages/ResetPasswordPage.jsx` | US-2: Password Reset |
| `code/frontend/tests/forgotPassword.test.jsx` | US-2: Password Reset |
| `code/frontend/tests/resetPassword.test.jsx` | US-2: Password Reset |

Shared foundation files (left unlinked, normal approval): `backend/requirements.txt`, `backend/.env.example`, `backend/app/__init__.py`, `main.py`, `config.py`, `database.py`, `models.py`, `routers/__init__.py`, `services/__init__.py`, `backend/tests/conftest.py`, `frontend/package.json`, `index.html`, `vite.config.js`, `tailwind.config.js`, `postcss.config.js`, `src/main.jsx`, `src/index.css`, `src/App.jsx`, `src/api/client.js`, `src/components/ui.jsx`, `README.md`, `.gitignore`.

## Questions
- The "Forgot password?" link on the login screen lives in `LoginPage.jsx` (US-1's file). I will not touch it; the reset pages are reachable at `/forgot-password` and `/reset-password`. Should US-1 add the link, or do you want me to ask for that one-line change here?
