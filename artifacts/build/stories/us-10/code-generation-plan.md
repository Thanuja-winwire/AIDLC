# US-10: Assign delivery partners — code generation plan
**Goal**: Every pickup and delivery task has an accountable, active Delivery Partner chosen by Staff · **Already in place**: nothing yet (US-1, US-2, US-3 are not merged into the main; this story is built independently from the main and creates the foundation files it needs at the code map's paths).

## Steps
1. Backend foundation (shared, unlinked): `requirements.txt`, `.env.example`, `config`, `database`, `security` (JWT, `require_roles`), `main` (registers the tasks router), `models` (`users`, `orders`, `delivery_tasks` per code map), `schemas`, `conftest`
2. Backend assignment: `POST /api/tasks/{id}/assign` (staff, admin; body `{partner_id}`): partner must exist, be active and have role `delivery_partner`, otherwise 400; reassignment replaces `partner_id`; status becomes `assigned`. Plus `GET /api/tasks?mine=` so the partner's list shows only their own tasks (staff/admin see all) — the minimal read AC1/AC2 need
3. Frontend foundation (shared, unlinked): package manifest, vite config (`/api` proxy to 8000), entry, routing, API client, auth state, styles, UI components
4. Frontend assignment UI: an "Assign partner" panel per pickup/delivery task (partner dropdown of active delivery partners, current assignee, error and empty states), shown on the staff order detail page
5. README (`## Setup`, `## Run`, `## Test`) with real commands

## Tests
`backend/tests/test_tasks_assign_api.py` → US10-AC1–3 · `frontend/tests/assign-partner.test.jsx` → UI behaviour of the assignment panel (US10-AC1–3 tagged where it checks them)

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/routers/tasks.py` | US-10: Assign delivery partners (FR-7) |
| `code/backend/tests/test_tasks_assign_api.py` | US-10: Assign delivery partners (FR-7) |
| `code/frontend/src/components/AssignPartner.jsx` | US-10: Assign delivery partners (FR-7) |
| `code/frontend/src/pages/staff/OrderDetail.jsx` | US-10: Assign delivery partners (FR-7) |
| `code/frontend/tests/assign-partner.test.jsx` | US-10: Assign delivery partners (FR-7) |

Shared/foundation files (not linked to a story, at code-map paths): `backend/requirements.txt`, `backend/.env.example`, `backend/app/{__init__,main,config,database,security,models,schemas}.py`, `backend/app/routers/__init__.py`, `backend/tests/conftest.py`, `frontend/{package.json,vite.config.js,index.html}`, `frontend/src/{main.jsx,App.jsx,api.js,AuthContext.jsx,styles.css}`, `frontend/src/components/ui.jsx`, `README.md`.

## Questions
- `OrderDetail.jsx` is shared with other staff stories (e.g. US-07, US-08, US-09). I'll create only a minimal page that loads the order and hosts the assignment panel; the other stories extend it. Is that OK?
- Task creation (when an order is placed) belongs to US-07, and the partner's full task screen to US-12; here I build only assignment plus the minimal task list read.
