# Code Generation Plan — crm-app (single unit)

**Sources**: specs.md, unit-of-work.md, code-map.md (authoritative paths, tables, API), business-rules.md, domain-entities.md, business-logic-model.md, frontend-components.md.
**Code root**: `code/` (greenfield). Docs only under `artifacts/`. No commands are run in this stage; install, build, boot and flows are covered in Build and Test instructions and run by Verify.
**Features implemented**: FR-1 to FR-9 (no user stories exist; see unit-of-work-story-map.md). Dependencies on other units: none.
**Contract rule**: the frontend uses exactly the API paths, field names and enum values (`admin`, `sales_executive`, `open|won|lost|converted`, `pending|completed`) from the code map; the backend is written first so the frontend reads real code.

## Steps
- [x] **Step 1 — Backend foundation**: requirements, config, database, models, schemas, security (hashing, JWT, current-user, admin guard, scope helper), seed (admin and default stages), app factory (`main.py`), `.env.example`, test fixtures (`conftest.py`).
- [x] **Step 2 — Backend business logic and API**: services and routers for auth/users, customers, leads, pipeline, reminders and notifications, interactions, reports (summary, breakdown, CSV), dashboard; API tests for each, including access control.
- [x] **Step 3 — Frontend**: Vite + React + Tailwind setup, API client, auth context and login, layout, UI primitives, feature pages (dashboard, customers, leads, pipeline board, stage admin, reminders, notification bell, timeline, reports, users) and UI tests. Built to the Enterprise UI Baseline (type scale, colour system, loading/empty/error states, responsive layout).
- [ ] **Step 4 — Documentation**: `README.md` (Setup, Run, Test), `.gitignore`, unit docs summary under `artifacts/build/crm-app/docs/`.

## File to User Story Map
No user stories were created (User Stories skipped); every file maps to the features below.

| File path | Features |
|---|---|
| code/backend/requirements.txt | FR-1 to FR-9 (foundation) |
| code/backend/app/__init__.py | FR-1 to FR-9 (foundation) |
| code/backend/app/main.py | FR-1 to FR-9 (foundation) |
| code/backend/app/config.py | FR-1 to FR-9 (foundation) |
| code/backend/app/database.py | FR-1 to FR-9 (foundation) |
| code/backend/app/models.py | FR-1 to FR-9 (foundation) |
| code/backend/app/schemas.py | FR-1 to FR-9 (foundation) |
| code/backend/app/security.py | FR-1 Auth and roles |
| code/backend/app/seed.py | FR-1 Auth and roles; FR-4 Pipeline |
| code/backend/app/routers/__init__.py | FR-1 to FR-9 (foundation) |
| code/backend/app/routers/auth.py | FR-1 Auth and roles |
| code/backend/app/routers/customers.py | FR-2 Customers |
| code/backend/app/routers/leads.py | FR-3 Leads |
| code/backend/app/routers/pipeline.py | FR-4 Pipeline |
| code/backend/app/routers/reminders.py | FR-5 Reminders |
| code/backend/app/routers/interactions.py | FR-6 Interactions |
| code/backend/app/routers/reports.py | FR-7 Reports |
| code/backend/app/routers/dashboard.py | FR-8 Dashboard |
| code/backend/app/services/__init__.py | FR-1 to FR-9 (foundation) |
| code/backend/app/services/auth_users.py | FR-1 Auth and roles; FR-9 User admin |
| code/backend/app/services/customers.py | FR-2 Customers |
| code/backend/app/services/leads.py | FR-3 Leads |
| code/backend/app/services/pipeline.py | FR-4 Pipeline |
| code/backend/app/services/reminders.py | FR-5 Reminders |
| code/backend/app/services/interactions.py | FR-6 Interactions |
| code/backend/app/services/reports.py | FR-7 Reports |
| code/backend/app/services/dashboard.py | FR-8 Dashboard |
| code/backend/tests/conftest.py | FR-1 to FR-9 (test foundation) |
| code/backend/tests/test_auth_api.py | FR-1; FR-9 |
| code/backend/tests/test_access_control_api.py | FR-1 Auth and roles |
| code/backend/tests/test_customers_api.py | FR-2 Customers |
| code/backend/tests/test_leads_api.py | FR-3 Leads |
| code/backend/tests/test_pipeline_api.py | FR-4 Pipeline |
| code/backend/tests/test_reminders_api.py | FR-5 Reminders |
| code/backend/tests/test_interactions_api.py | FR-6 Interactions |
| code/backend/tests/test_reports_api.py | FR-7 Reports; FR-8 Dashboard |
| code/backend/.env.example | FR-1 (config) |
| code/frontend/package.json | FR-1 to FR-9 (frontend foundation) |
| code/frontend/vite.config.js | FR-1 to FR-9 (frontend foundation) |
| code/frontend/tailwind.config.js | FR-1 to FR-9 (frontend foundation) |
| code/frontend/postcss.config.js | FR-1 to FR-9 (frontend foundation) |
| code/frontend/index.html | FR-1 to FR-9 (frontend foundation) |
| code/frontend/src/main.jsx | FR-1 to FR-9 (frontend foundation) |
| code/frontend/src/App.jsx | FR-1 to FR-9 (routing) |
| code/frontend/src/index.css | FR-1 to FR-9 (styles) |
| code/frontend/src/api/client.js | FR-1 to FR-9 (API client) |
| code/frontend/src/features/auth/AuthContext.jsx | FR-1 Auth and roles |
| code/frontend/src/features/auth/LoginPage.jsx | FR-1 Auth and roles |
| code/frontend/src/features/dashboard/DashboardPage.jsx | FR-8 Dashboard |
| code/frontend/src/features/customers/CustomersPage.jsx | FR-2 Customers |
| code/frontend/src/features/customers/CustomerDetailPage.jsx | FR-2 Customers; FR-5; FR-6 |
| code/frontend/src/features/customers/CustomerForm.jsx | FR-2 Customers |
| code/frontend/src/features/customers/api.js | FR-2 Customers |
| code/frontend/src/features/leads/LeadsPage.jsx | FR-3 Leads |
| code/frontend/src/features/leads/LeadDetailPage.jsx | FR-3 Leads; FR-4; FR-5; FR-6 |
| code/frontend/src/features/leads/LeadForm.jsx | FR-3 Leads |
| code/frontend/src/features/leads/api.js | FR-3 Leads |
| code/frontend/src/features/pipeline/PipelinePage.jsx | FR-4 Pipeline |
| code/frontend/src/features/pipeline/StageAdmin.jsx | FR-4 Pipeline |
| code/frontend/src/features/pipeline/api.js | FR-4 Pipeline |
| code/frontend/src/features/reminders/RemindersPage.jsx | FR-5 Reminders |
| code/frontend/src/features/reminders/ReminderList.jsx | FR-5 Reminders (reminder list and item reused on lead/customer detail and Reminders page) |
| code/frontend/src/features/reminders/ReminderForm.jsx | FR-5 Reminders |
| code/frontend/src/features/reminders/NotificationBell.jsx | FR-5 Reminders |
| code/frontend/src/features/reminders/api.js | FR-5 Reminders |
| code/frontend/src/features/interactions/Timeline.jsx | FR-6 Interactions |
| code/frontend/src/features/interactions/InteractionForm.jsx | FR-6 Interactions |
| code/frontend/src/features/interactions/api.js | FR-6 Interactions |
| code/frontend/src/features/reports/ReportsPage.jsx | FR-7 Reports |
| code/frontend/src/features/reports/api.js | FR-7 Reports; FR-8 Dashboard |
| code/frontend/src/features/users/UsersPage.jsx | FR-9 User admin |
| code/frontend/src/features/users/api.js | FR-9 User admin |
| code/frontend/src/components/Layout.jsx | FR-1 to FR-9 (layout) |
| code/frontend/src/components/ui.jsx | FR-1 to FR-9 (UI primitives) |
| code/frontend/tests/ui.test.jsx | FR-1 to FR-9 (UI tests) |
| code/README.md | FR-1 to FR-9 (docs) |
| code/.gitignore | FR-1 to FR-9 (repo) |

Self-check: 71 planned `code/` files (ReminderList.jsx added during Step 3), 71 rows in this map.
