# Code Generation Plan: food-rescue-platform

Single unit (modular monolith). Greenfield. Code under `code/backend/` (FastAPI, SQLAlchemy 2, PostgreSQL) and `code/frontend/` (React, TypeScript, Vite, Tailwind, TanStack Query). Inputs: stories.md, domain-entities.md, business-rules.md, frontend-components.md, app-architecture.md.

Simplifications against the architecture (kept inside the approved design): ORM models live in one `core/models.py` (avoids cross-module import cycles; the RequestStatusPort is replaced by direct service calls in a fixed lock order); tables are created at startup with `create_all` instead of Alembic (Simple workflow); the UI kit is one `components/ui/ui.tsx` file.

## Steps
- [ ] **Step 1 - Backend foundation**: config, DB, security, errors, enums and models, role dependencies, requirements, env example, app entrypoint, auth-users module (register, login, me), test fixtures and auth tests.
- [ ] **Step 2 - Backend business logic and API**: listings, requests, deliveries, history-notifications, admin, expiry job and scheduler, with tests for quantity locking, claim races, expiry.
- [ ] **Step 3 - Frontend**: Vite/Tailwind setup, API client, auth context, app shell, UI kit, all role pages, notification bell and pages, dev proxy to port 8000, a unit test.
- [ ] **Step 4 - Documentation and deployment**: README, docker-compose for PostgreSQL, .gitignore, unit summary.

## Context
- Stories: US-1 to US-13. Dependencies: PostgreSQL only. Frontend paths: /api/auth, /api/listings, /api/requests, /api/deliveries, /api/history, /api/notifications, /api/admin (backend routers mounted at /auth, /listings ... and the dev proxy strips `/api`).
- Dev wiring: backend on port 8000, frontend on 5173, Vite proxy `/api` -> `http://localhost:8000` with prefix rewrite.

## File to User Story Map

### Backend foundation and auth (Step 1)
| File path | User stories |
|-----------|--------------|
| code/backend/requirements.txt | US-1: Register and Manage Account (FR1) |
| code/backend/.env.example | US-1: Register and Manage Account (FR1) |
| code/backend/app/__init__.py | US-1: Register and Manage Account (FR1) |
| code/backend/app/core/__init__.py | US-1: Register and Manage Account (FR1) |
| code/backend/app/core/config.py | US-1: Register and Manage Account (FR1) |
| code/backend/app/core/db.py | US-1: Register and Manage Account (FR1) |
| code/backend/app/core/security.py | US-1: Register and Manage Account (FR1) |
| code/backend/app/core/errors.py | US-13: Concurrency and Expiry Safeguards (FR3, FR4, FR5, FR7) |
| code/backend/app/core/models.py | US-1: Register and Manage Account (FR1); US-2: Create and Manage Surplus Listings (FR2, FR3, FR4); US-5: Request a Donation and Choose Fulfilment (FR5, FR6); US-7: Register and Claim Delivery Tasks (FR1, FR7); US-11: Donation History and Notifications (FR8, FR9) |
| code/backend/app/core/deps.py | US-1: Register and Manage Account (FR1); US-9: Approve and Manage Users (FR1, FR10) |
| code/backend/app/auth_users/__init__.py | US-1: Register and Manage Account (FR1) |
| code/backend/app/auth_users/schemas.py | US-1: Register and Manage Account (FR1) |
| code/backend/app/auth_users/service.py | US-1: Register and Manage Account (FR1); US-7: Register and Claim Delivery Tasks (FR1, FR7) |
| code/backend/app/auth_users/router.py | US-1: Register and Manage Account (FR1) |
| code/backend/app/main.py | US-1: Register and Manage Account (FR1); US-13: Concurrency and Expiry Safeguards (FR3, FR4, FR5, FR7) |
| code/backend/tests/__init__.py | US-1: Register and Manage Account (FR1) |
| code/backend/tests/conftest.py | US-1: Register and Manage Account (FR1) |
| code/backend/tests/test_auth.py | US-1: Register and Manage Account (FR1); US-9: Approve and Manage Users (FR1, FR10) |

### Backend business logic and API (Step 2)
| File path | User stories |
|-----------|--------------|
| code/backend/app/history_notifications/__init__.py | US-11: Donation History and Notifications (FR8, FR9) |
| code/backend/app/history_notifications/service.py | US-11: Donation History and Notifications (FR8, FR9); US-12: Volunteer and Role-Based History (FR9) |
| code/backend/app/history_notifications/schemas.py | US-11: Donation History and Notifications (FR8, FR9) |
| code/backend/app/history_notifications/router.py | US-11: Donation History and Notifications (FR8, FR9); US-12: Volunteer and Role-Based History (FR9) |
| code/backend/app/listings/__init__.py | US-2: Create and Manage Surplus Listings (FR2, FR3, FR4) |
| code/backend/app/listings/schemas.py | US-2: Create and Manage Surplus Listings (FR2, FR3, FR4); US-4: Register and Browse Available Food (FR1, FR3, FR4) |
| code/backend/app/listings/service.py | US-2: Create and Manage Surplus Listings (FR2, FR3, FR4); US-4: Register and Browse Available Food (FR1, FR3, FR4) |
| code/backend/app/listings/router.py | US-2: Create and Manage Surplus Listings (FR2, FR3, FR4); US-4: Register and Browse Available Food (FR1, FR3, FR4) |
| code/backend/app/requests/__init__.py | US-5: Request a Donation and Choose Fulfilment (FR5, FR6) |
| code/backend/app/requests/schemas.py | US-5: Request a Donation and Choose Fulfilment (FR5, FR6); US-3: Review Requests and Schedule Pickup (FR5, FR6) |
| code/backend/app/requests/service.py | US-3: Review Requests and Schedule Pickup (FR5, FR6); US-5: Request a Donation and Choose Fulfilment (FR5, FR6); US-6: Confirm Receipt (FR7, FR9); US-13: Concurrency and Expiry Safeguards (FR3, FR4, FR5, FR7) |
| code/backend/app/requests/router.py | US-3: Review Requests and Schedule Pickup (FR5, FR6); US-5: Request a Donation and Choose Fulfilment (FR5, FR6); US-6: Confirm Receipt (FR7, FR9) |
| code/backend/app/deliveries/__init__.py | US-7: Register and Claim Delivery Tasks (FR1, FR7) |
| code/backend/app/deliveries/schemas.py | US-7: Register and Claim Delivery Tasks (FR1, FR7); US-8: Update Delivery Status (FR7, FR8) |
| code/backend/app/deliveries/service.py | US-7: Register and Claim Delivery Tasks (FR1, FR7); US-8: Update Delivery Status (FR7, FR8); US-13: Concurrency and Expiry Safeguards (FR3, FR4, FR5, FR7) |
| code/backend/app/deliveries/router.py | US-7: Register and Claim Delivery Tasks (FR1, FR7); US-8: Update Delivery Status (FR7, FR8) |
| code/backend/app/admin/__init__.py | US-9: Approve and Manage Users (FR1, FR10) |
| code/backend/app/admin/service.py | US-9: Approve and Manage Users (FR1, FR10); US-10: Platform Overview and Reports (FR9, FR10) |
| code/backend/app/admin/router.py | US-9: Approve and Manage Users (FR1, FR10); US-10: Platform Overview and Reports (FR9, FR10) |
| code/backend/app/expiry_job/__init__.py | US-13: Concurrency and Expiry Safeguards (FR3, FR4, FR5, FR7) |
| code/backend/app/expiry_job/service.py | US-13: Concurrency and Expiry Safeguards (FR3, FR4, FR5, FR7) |
| code/backend/app/expiry_job/scheduler.py | US-13: Concurrency and Expiry Safeguards (FR3, FR4, FR5, FR7) |
| code/backend/tests/test_listings_requests.py | US-2: Create and Manage Surplus Listings (FR2, FR3, FR4); US-3: Review Requests and Schedule Pickup (FR5, FR6); US-5: Request a Donation and Choose Fulfilment (FR5, FR6); US-13: Concurrency and Expiry Safeguards (FR3, FR4, FR5, FR7) |
| code/backend/tests/test_deliveries_expiry.py | US-7: Register and Claim Delivery Tasks (FR1, FR7); US-8: Update Delivery Status (FR7, FR8); US-6: Confirm Receipt (FR7, FR9); US-13: Concurrency and Expiry Safeguards (FR3, FR4, FR5, FR7) |

### Frontend (Step 3)
| File path | User stories |
|-----------|--------------|
| code/frontend/package.json | US-1: Register and Manage Account (FR1) |
| code/frontend/vite.config.ts | US-1: Register and Manage Account (FR1) |
| code/frontend/tsconfig.json | US-1: Register and Manage Account (FR1) |
| code/frontend/tsconfig.node.json | US-1: Register and Manage Account (FR1) |
| code/frontend/index.html | US-1: Register and Manage Account (FR1) |
| code/frontend/tailwind.config.js | US-1: Register and Manage Account (FR1) |
| code/frontend/postcss.config.js | US-1: Register and Manage Account (FR1) |
| code/frontend/src/vite-env.d.ts | US-1: Register and Manage Account (FR1) |
| code/frontend/src/index.css | US-1: Register and Manage Account (FR1) |
| code/frontend/src/main.tsx | US-1: Register and Manage Account (FR1) |
| code/frontend/src/api/types.ts | US-2: Create and Manage Surplus Listings (FR2, FR3, FR4); US-5: Request a Donation and Choose Fulfilment (FR5, FR6); US-7: Register and Claim Delivery Tasks (FR1, FR7) |
| code/frontend/src/api/client.ts | US-1: Register and Manage Account (FR1); US-13: Concurrency and Expiry Safeguards (FR3, FR4, FR5, FR7) |
| code/frontend/src/lib/format.ts | US-2: Create and Manage Surplus Listings (FR2, FR3, FR4); US-4: Register and Browse Available Food (FR1, FR3, FR4) |
| code/frontend/src/lib/format.test.ts | US-2: Create and Manage Surplus Listings (FR2, FR3, FR4) |
| code/frontend/src/components/ui/ui.tsx | US-1: Register and Manage Account (FR1); US-4: Register and Browse Available Food (FR1, FR3, FR4) |
| code/frontend/src/app/AuthContext.tsx | US-1: Register and Manage Account (FR1) |
| code/frontend/src/app/ProtectedRoute.tsx | US-1: Register and Manage Account (FR1); US-9: Approve and Manage Users (FR1, FR10) |
| code/frontend/src/app/AppShell.tsx | US-11: Donation History and Notifications (FR8, FR9) |
| code/frontend/src/app/App.tsx | US-1: Register and Manage Account (FR1) |
| code/frontend/src/pages/auth/Login.tsx | US-1: Register and Manage Account (FR1) |
| code/frontend/src/pages/auth/Register.tsx | US-1: Register and Manage Account (FR1); US-4: Register and Browse Available Food (FR1, FR3, FR4); US-7: Register and Claim Delivery Tasks (FR1, FR7) |
| code/frontend/src/pages/donor/MyListings.tsx | US-2: Create and Manage Surplus Listings (FR2, FR3, FR4) |
| code/frontend/src/pages/donor/ListingForm.tsx | US-2: Create and Manage Surplus Listings (FR2, FR3, FR4) |
| code/frontend/src/pages/donor/ListingRequests.tsx | US-3: Review Requests and Schedule Pickup (FR5, FR6) |
| code/frontend/src/pages/ngo/BrowseListings.tsx | US-4: Register and Browse Available Food (FR1, FR3, FR4) |
| code/frontend/src/pages/ngo/ListingDetail.tsx | US-5: Request a Donation and Choose Fulfilment (FR5, FR6) |
| code/frontend/src/pages/ngo/MyRequests.tsx | US-6: Confirm Receipt (FR7, FR9); US-5: Request a Donation and Choose Fulfilment (FR5, FR6) |
| code/frontend/src/pages/volunteer/TaskBoard.tsx | US-7: Register and Claim Delivery Tasks (FR1, FR7) |
| code/frontend/src/pages/volunteer/MyDeliveries.tsx | US-8: Update Delivery Status (FR7, FR8) |
| code/frontend/src/pages/admin/Dashboard.tsx | US-10: Platform Overview and Reports (FR9, FR10) |
| code/frontend/src/pages/admin/Users.tsx | US-9: Approve and Manage Users (FR1, FR10) |
| code/frontend/src/pages/admin/AllHistory.tsx | US-10: Platform Overview and Reports (FR9, FR10) |
| code/frontend/src/pages/shared/History.tsx | US-11: Donation History and Notifications (FR8, FR9); US-12: Volunteer and Role-Based History (FR9) |
| code/frontend/src/pages/shared/Notifications.tsx | US-11: Donation History and Notifications (FR8, FR9) |

### Documentation and deployment (Step 4)
| File path | User stories |
|-----------|--------------|
| code/README.md | US-1: Register and Manage Account (FR1) |
| code/.gitignore | US-1: Register and Manage Account (FR1) |
| code/docker-compose.yml | US-1: Register and Manage Account (FR1) |
