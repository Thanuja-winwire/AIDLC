# US-9: View the dashboard and feedback — code generation plan
**Goal**: Admin sees order counts, revenue and average rating at a glance, and Admin/Staff can read all customer feedback · **Already in place**: nothing yet (empty `code/`). Layout follows `design/app-architecture/app-architecture.md` and the US-3 / US-6 / US-7 plans: `code/backend/app/{core,models,schemas,routers,services}`, `code/frontend/src/{api,auth,components,pages,hooks}`.

## Steps
1. Backend foundation (shared, unlinked, created only if missing): config, DB session, JWT current-user and `require_role` dependencies, models (User, Order, Payment, Feedback), `main.py` with the `/api` router, `requirements.txt`, `conftest.py`
2. Dashboard logic: `dashboard_service.get_summary` (order count per status with zeros for empty statuses, revenue = sum of payments, average rating rounded to 2 decimals or `null` when no feedback) and `feedback_service.list_feedback` (order reference, rating, comment, newest first); schemas in `schemas/dashboard.py`
3. API: `GET /api/dashboard` (admin only; 403 otherwise) and `GET /api/feedback` (admin and staff; 403 for customers and partners)
4. Backend tests (US9-AC1–3), including feedback list and role checks
5. Frontend: `/admin/dashboard` page (status count cards, revenue and average rating cards) and `/admin/feedback` page (feedback table) with loading, empty and error states; hooks `useDashboard` and `useFeedback`; role-based home redirect at `/` (admin → `/admin/dashboard`, staff → `/manage/orders`, customer → `/orders`, partner → `/tasks`); Vite/React/Tailwind foundation created if missing (shared, unlinked); vitest tests
6. README `## Setup`, `## Run`, `## Test` (only if missing or changed)

## Tests
`code/backend/tests/test_us9_dashboard.py` → US9-AC1, US9-AC2, US9-AC3 · `code/frontend/src/__tests__/DashboardPage.test.jsx`, `FeedbackPage.test.jsx`, `HomeRedirect.test.jsx` → page coverage (loading, empty, error, populated, role redirect)

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/services/dashboard_service.py` | US-9: View the dashboard and feedback |
| `code/backend/app/services/feedback_service.py` | US-9: View the dashboard and feedback |
| `code/backend/app/schemas/dashboard.py` | US-9: View the dashboard and feedback |
| `code/backend/app/routers/dashboard.py` | US-9: View the dashboard and feedback |
| `code/backend/app/routers/feedback.py` | US-9: View the dashboard and feedback |
| `code/backend/tests/test_us9_dashboard.py` | US-9: View the dashboard and feedback |
| `code/frontend/src/pages/DashboardPage.jsx` | US-9: View the dashboard and feedback |
| `code/frontend/src/pages/FeedbackPage.jsx` | US-9: View the dashboard and feedback |
| `code/frontend/src/components/StatCard.jsx` | US-9: View the dashboard and feedback |
| `code/frontend/src/components/HomeRedirect.jsx` | US-9: View the dashboard and feedback |
| `code/frontend/src/hooks/useDashboard.js` | US-9: View the dashboard and feedback |
| `code/frontend/src/hooks/useFeedback.js` | US-9: View the dashboard and feedback |
| `code/frontend/src/__tests__/DashboardPage.test.jsx` | US-9: View the dashboard and feedback |
| `code/frontend/src/__tests__/FeedbackPage.test.jsx` | US-9: View the dashboard and feedback |
| `code/frontend/src/__tests__/HomeRedirect.test.jsx` | US-9: View the dashboard and feedback |

Shared foundation files (not linked to a story, normal approval, created only if missing): `code/backend/requirements.txt`, `code/backend/app/main.py`, `code/backend/app/core/{config,database,security,deps}.py`, `code/backend/app/models/{__init__,user,order,payment,feedback}.py`, `code/backend/tests/conftest.py`, `code/frontend/{package.json,vite.config.js,index.html,tailwind.config.js,postcss.config.js}`, `code/frontend/src/{main.jsx,App.jsx,index.css}`, `code/frontend/src/api/client.js`, `code/frontend/src/auth/AuthContext.jsx`, `code/frontend/src/components/Layout.jsx`, `code/README.md`.

## Questions
- **Feedback router**: `routers/feedback.py` will hold only `GET /api/feedback`. US-4 adds `POST /api/orders/{id}/feedback` and owns the Feedback model's submit rules; I create the shared Feedback model only if it's missing. OK?
- **Dependencies**: login (US-1), orders (US-2/5), payments (US-6) and feedback submission (US-4) are other stories. I'll seed users, orders, payments and feedback directly in tests and build none of those endpoints. OK?
- **Revenue**: revenue is the plain sum of all payments (including overpayments), also on Cancelled orders, since the story says "sum of payments". OK?
