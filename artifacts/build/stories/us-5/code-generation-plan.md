# US-5: View customer feedback — code generation plan
**Goal**: Admin and Staff can see every rating and comment with its order and customer, and Customers are refused · **Already in place**: nothing yet (US-1, US-2, US-3 are not merged, so this story creates the shared foundation it needs at the code-map paths; the pull-request merge combines overlapping files).

## Steps
1. Backend foundation — config, database, models (users, customers, orders, feedback only), JWT security with role check, app entry, requirements, `.env.example`
2. Backend feature — `GET /api/feedback` (staff, admin; customer gets 403) with the feedback schema, plus backend tests
3. Frontend — app shell, API client, auth state, styles, UI parts (empty state, spinner, error banner, table), role-guarded `/feedback` list page for staff/admin (columns: rating, comment, order ID, customer, date), plus tests
4. README (Setup, Run, Test) and frontend test setup (vitest)

## Tests
`backend/tests/test_tasks_feedback_api.py` → US5-AC1–3 (list shows rating/comment/order/customer; empty list; customer gets 403) · `frontend/tests/app.test.jsx` → US5-AC1–2 (page shows the fields; empty state shown)

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/routers/feedback.py` | US-05: View customer feedback (FR-9) |
| `code/backend/tests/test_tasks_feedback_api.py` | US-05: View customer feedback (FR-9) |
| `code/frontend/src/pages/Feedback.jsx` | US-05: View customer feedback (FR-9) |
| `code/frontend/tests/app.test.jsx` | US-05: View customer feedback (FR-9) |

Shared foundation files, not linked to a story (normal approval): `backend/requirements.txt`, `backend/.env.example`, `backend/app/__init__.py`, `backend/app/main.py`, `backend/app/config.py`, `backend/app/database.py`, `backend/app/security.py`, `backend/app/models.py`, `backend/app/schemas.py`, `backend/app/routers/__init__.py`, `backend/tests/conftest.py`, `frontend/package.json`, `frontend/vite.config.js`, `frontend/index.html`, `frontend/src/main.jsx`, `frontend/src/App.jsx`, `frontend/src/api.js`, `frontend/src/AuthContext.jsx`, `frontend/src/styles.css`, `frontend/src/components/ui.jsx`, `frontend/src/components/Layout.jsx`, `README.md`.

## Questions
None. Login/registration (US-14) is not built here: tests mint tokens directly, and the frontend reads the saved session from the browser.
