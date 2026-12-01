# Code Generation Plan — parking-management-app (single unit)

Stack: FastAPI + SQLAlchemy (SQLite default, DATABASE_URL configurable) backend in `code/backend`; React + Vite + Tailwind frontend in `code/frontend`. Frontend dev server proxies `/api` to backend on port 8000. All backend routes are mounted under `/api`.

Sources: specs.md, stories.md, unit-of-work.md, app-architecture.md, domain-entities.md, business-logic-model.md, business-rules.md. Single unit: no inter-unit dependencies; no Figma links; NFR/infra stages skipped.

## Steps
- [ ] **Step 1 — Foundation (backend)**: config, database, models, schemas, security (hashing, JWT, role dependencies), fee calculation, audit helper, seed, requirements, env example, with unit tests for fees and security. Stories: US-3, US-4, US-14, US-18, US-19.
- [ ] **Step 2 — Business logic and API (backend)**: reservation and parking services, all routers (auth, users, areas/slots, vehicles, reservations, parking/payments, tariffs, violations, reports, audit), app entry, API tests. Stories: US-1 to US-13, US-15 to US-20.
- [ ] **Step 3 — Frontend, docs**: React/Tailwind app with role-based layout and pages for Admin, Attendant, Customer; README, .gitignore, unit summary. Stories: all, UI side.

## File to User Story Map

| File path | User stories |
|-----------|--------------|
| code/backend/requirements.txt | US-14: Register and log in (FR-1) |
| code/backend/.env.example | US-18: Login rate limiting and secure sessions (FR-1, NFR) |
| code/backend/app/__init__.py | US-14: Register and log in (FR-1) |
| code/backend/app/config.py | US-18: Login rate limiting and secure sessions (FR-1, NFR) |
| code/backend/app/database.py | US-20: Prevent double-booking and double-occupancy (FR-5, FR-6, NFR) |
| code/backend/app/models.py | US-1: Manage parking areas (FR-2); US-2: Manage slots (FR-3); US-3: Manage users and attendants (FR-1); US-4: Configure fee tariffs (FR-7); US-8: Record vehicle entry (FR-4, FR-6); US-16: Reserve and cancel a slot (FR-5) |
| code/backend/app/schemas.py | US-1: Manage parking areas (FR-2); US-2: Manage slots (FR-3); US-3: Manage users and attendants (FR-1); US-4: Configure fee tariffs (FR-7); US-11: Record payments (FR-8); US-14: Register and log in (FR-1); US-16: Reserve and cancel a slot (FR-5) |
| code/backend/app/security.py | US-18: Login rate limiting and secure sessions (FR-1, NFR); US-19: Enforce role-based authorization (FR-1, NFR) |
| code/backend/app/services/__init__.py | US-10: Record vehicle exit and compute fee (FR-6, FR-7) |
| code/backend/app/services/fees.py | US-4: Configure fee tariffs (FR-7); US-10: Record vehicle exit and compute fee (FR-6, FR-7) |
| code/backend/app/services/audit.py | US-7: Review audit log (FR-11) |
| code/backend/app/services/reservations.py | US-9: Honor reservations at entry (FR-5, FR-6); US-16: Reserve and cancel a slot (FR-5); US-20: Prevent double-booking and double-occupancy (FR-5, FR-6, NFR) |
| code/backend/app/services/parking.py | US-8: Record vehicle entry (FR-4, FR-6); US-9: Honor reservations at entry (FR-5, FR-6); US-10: Record vehicle exit and compute fee (FR-6, FR-7); US-11: Record payments (FR-8); US-20: Prevent double-booking and double-occupancy (FR-5, FR-6, NFR) |
| code/backend/app/seed.py | US-3: Manage users and attendants (FR-1) |
| code/backend/app/routers/__init__.py | US-19: Enforce role-based authorization (FR-1, NFR) |
| code/backend/app/routers/auth.py | US-14: Register and log in (FR-1); US-18: Login rate limiting and secure sessions (FR-1, NFR) |
| code/backend/app/routers/users.py | US-3: Manage users and attendants (FR-1) |
| code/backend/app/routers/areas.py | US-1: Manage parking areas (FR-2); US-2: Manage slots (FR-3); US-13: View live slot availability (FR-3) |
| code/backend/app/routers/vehicles.py | US-15: Manage my vehicles (FR-4) |
| code/backend/app/routers/reservations.py | US-16: Reserve and cancel a slot (FR-5); US-9: Honor reservations at entry (FR-5, FR-6) |
| code/backend/app/routers/parking.py | US-8: Record vehicle entry (FR-4, FR-6); US-10: Record vehicle exit and compute fee (FR-6, FR-7); US-11: Record payments (FR-8); US-17: View history, fees, payments, and violations (FR-6, FR-8, FR-9) |
| code/backend/app/routers/tariffs.py | US-4: Configure fee tariffs (FR-7) |
| code/backend/app/routers/violations.py | US-5: Manage violations and fines (FR-9); US-12: Issue violations (FR-9); US-17: View history, fees, payments, and violations (FR-6, FR-8, FR-9) |
| code/backend/app/routers/reports.py | US-6: View occupancy and revenue reports (FR-10) |
| code/backend/app/routers/audit.py | US-7: Review audit log (FR-11) |
| code/backend/app/main.py | US-19: Enforce role-based authorization (FR-1, NFR) |
| code/backend/tests/__init__.py | US-19: Enforce role-based authorization (FR-1, NFR) |
| code/backend/tests/conftest.py | US-19: Enforce role-based authorization (FR-1, NFR) |
| code/backend/tests/test_fees.py | US-4: Configure fee tariffs (FR-7); US-10: Record vehicle exit and compute fee (FR-6, FR-7) |
| code/backend/tests/test_auth.py | US-14: Register and log in (FR-1); US-18: Login rate limiting and secure sessions (FR-1, NFR); US-19: Enforce role-based authorization (FR-1, NFR) |
| code/backend/tests/test_parking_flow.py | US-8: Record vehicle entry (FR-4, FR-6); US-10: Record vehicle exit and compute fee (FR-6, FR-7); US-11: Record payments (FR-8); US-16: Reserve and cancel a slot (FR-5); US-20: Prevent double-booking and double-occupancy (FR-5, FR-6, NFR) |
| code/frontend/package.json | US-14: Register and log in (FR-1) |
| code/frontend/vite.config.js | US-14: Register and log in (FR-1) |
| code/frontend/index.html | US-14: Register and log in (FR-1) |
| code/frontend/tailwind.config.js | US-14: Register and log in (FR-1) |
| code/frontend/postcss.config.js | US-14: Register and log in (FR-1) |
| code/frontend/src/main.jsx | US-14: Register and log in (FR-1) |
| code/frontend/src/index.css | US-14: Register and log in (FR-1) |
| code/frontend/src/api.js | US-19: Enforce role-based authorization (FR-1, NFR) |
| code/frontend/src/auth.jsx | US-14: Register and log in (FR-1); US-18: Login rate limiting and secure sessions (FR-1, NFR) |
| code/frontend/src/App.jsx | US-19: Enforce role-based authorization (FR-1, NFR) |
| code/frontend/src/components/Layout.jsx | US-19: Enforce role-based authorization (FR-1, NFR) |
| code/frontend/src/components/ui.jsx | US-13: View live slot availability (FR-3) |
| code/frontend/src/pages/LoginPage.jsx | US-14: Register and log in (FR-1) |
| code/frontend/src/pages/RegisterPage.jsx | US-14: Register and log in (FR-1) |
| code/frontend/src/pages/admin/AreasPage.jsx | US-1: Manage parking areas (FR-2); US-2: Manage slots (FR-3) |
| code/frontend/src/pages/admin/UsersPage.jsx | US-3: Manage users and attendants (FR-1) |
| code/frontend/src/pages/admin/TariffsPage.jsx | US-4: Configure fee tariffs (FR-7) |
| code/frontend/src/pages/admin/ReportsPage.jsx | US-6: View occupancy and revenue reports (FR-10) |
| code/frontend/src/pages/admin/AuditPage.jsx | US-7: Review audit log (FR-11) |
| code/frontend/src/pages/ViolationsPage.jsx | US-5: Manage violations and fines (FR-9); US-12: Issue violations (FR-9) |
| code/frontend/src/pages/attendant/GatePage.jsx | US-8: Record vehicle entry (FR-4, FR-6); US-9: Honor reservations at entry (FR-5, FR-6); US-10: Record vehicle exit and compute fee (FR-6, FR-7); US-11: Record payments (FR-8) |
| code/frontend/src/pages/attendant/AvailabilityPage.jsx | US-13: View live slot availability (FR-3) |
| code/frontend/src/pages/customer/VehiclesPage.jsx | US-15: Manage my vehicles (FR-4) |
| code/frontend/src/pages/customer/ReservationsPage.jsx | US-16: Reserve and cancel a slot (FR-5) |
| code/frontend/src/pages/customer/HistoryPage.jsx | US-17: View history, fees, payments, and violations (FR-6, FR-8, FR-9) |
| code/README.md | US-14: Register and log in (FR-1) |
| code/.gitignore | US-14: Register and log in (FR-1) |


## Execution Progress
- [x] **Step 1 — Foundation (backend)**: complete
- [x] **Step 2 — Business logic and API (backend)**: complete
- [x] **Step 3 — Frontend, docs**: complete

All 57 mapped files were generated. Static checks (imports, cross-unit contracts, frontend-to-backend paths under `/api`, proxy port 8000) were done by reading the code. Compile, boot and runtime checks are deferred to Verify.
