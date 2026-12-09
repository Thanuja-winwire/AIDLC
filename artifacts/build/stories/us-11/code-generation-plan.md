# US-11: Manage users, courses and view totals — code generation plan
**Goal**: Admin console — manage users and courses, see platform totals · **Already in place**: app skeleton on the main (FastAPI app with `/api` router loader, `User`/`Course` models, `require_role`, Vite/React shell with `RequireRole`, `Layout`, `apiFetch`). US-5/6/7/8 are not merged yet; this story is built independently from the main and its own requirements.

## Steps
1. Backend admin feature: `app/admin/` schemas, service and router (users search/create/edit/deactivate/role, courses list/edit/unpublish/delete, totals), all admin-only; register `app.admin.router` in the router list.
2. Backend tests: `test_admin_api.py` covering AC1–AC3 plus 401/403 for non-admins.
3. Frontend: admin API functions, shared UI pieces (Button, Card, Badge, Input, Spinner, EmptyState, ErrorState, ConfirmDialog) if missing, and the three admin pages (Dashboard, Users, Courses) routed under `/admin`.
4. Frontend tests (vitest + Testing Library) for the three pages; README update (admin console notes, test commands unchanged).

## Tests
`backend/tests/test_admin_api.py` → US11-AC1, US11-AC2, US11-AC3 · `frontend/tests/admin.test.jsx` → US11-AC1, US11-AC2, US11-AC3 (each test named with its tag)

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/admin/__init__.py` | US-11: Manage users, courses and view totals (FR-A1, FR-A2, FR-A3) |
| `code/backend/app/admin/schemas.py` | US-11: Manage users, courses and view totals (FR-A1, FR-A2, FR-A3) |
| `code/backend/app/admin/service.py` | US-11: Manage users, courses and view totals (FR-A1, FR-A2, FR-A3) |
| `code/backend/app/admin/router.py` | US-11: Manage users, courses and view totals (FR-A1, FR-A2, FR-A3) |
| `code/backend/tests/test_admin_api.py` | US-11: Manage users, courses and view totals (FR-A1, FR-A2, FR-A3) |
| `code/frontend/src/pages/admin/AdminDashboard.jsx` | US-11: Manage users, courses and view totals (FR-A1, FR-A2, FR-A3) |
| `code/frontend/src/pages/admin/AdminUsers.jsx` | US-11: Manage users, courses and view totals (FR-A1, FR-A2, FR-A3) |
| `code/frontend/src/pages/admin/AdminCourses.jsx` | US-11: Manage users, courses and view totals (FR-A1, FR-A2, FR-A3) |
| `code/frontend/tests/admin.test.jsx` | US-11: Manage users, courses and view totals (FR-A1, FR-A2, FR-A3) |

Shared files, not linked to a story (normal approval): `code/backend/app/main.py` (add `"app.admin.router"` to `ROUTER_MODULES`), `code/backend/app/models.py` (add `Enrollment` and `Certificate` tables for the totals, per the code map), `code/frontend/src/api/endpoints.js`, `code/frontend/src/App.jsx` (admin routes), `code/frontend/src/components/ui/*.jsx` (only those not on the main yet), `code/README.md`.

## Questions
1. The main's `User` uses `name` and `Course` uses `status` (`draft|published`), while the code map's API uses `full_name` and `is_published`. I'll keep the models as they are and map to the code map's API names in the admin schemas. OK?
2. This story needs small edits to shared files other stories own: `main.py` (register the admin router), `models.py` (add `Enrollment` and `Certificate` so totals can be counted), and `App.jsx` (admin routes). I'll make exactly those edits unless you object.
