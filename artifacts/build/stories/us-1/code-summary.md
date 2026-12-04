# US-1 Register and Login — code summary

Generated under `code/`: backend (config, database, models `User` and `Expense`, security with bcrypt + expiring JWT + `get_current_user`, auth service, `/api/auth/register|login|me`, FastAPI app with CORS) and frontend (Vite with `/api` proxy to 8000, Tailwind, auth context, API client that clears the token and redirects on 401, protected routes, Login/Register pages, logout in layout).

Tests: `backend/tests/test_auth_api.py` (US1-AC1–AC6; AC6 uses a test-only owner-scoped route in `conftest.py`), `frontend/tests/auth.test.jsx`, `frontend/tests/client.test.js`.

Not included: `PasswordResetToken` (US-2), real `/api/expenses` routes (US-3).
Checks: imports resolve, dependencies are listed in the manifests, and frontend call paths match the registered backend routes. Nothing was run in this step; Verify runs it.
