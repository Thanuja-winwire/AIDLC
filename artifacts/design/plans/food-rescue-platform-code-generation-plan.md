# Code Generation Plan: food-rescue-platform

Single unit (modular monolith). Greenfield. Code under `code/backend/` (FastAPI, SQLAlchemy 2, PostgreSQL) and `code/frontend/` (React, TypeScript, Vite, Tailwind, TanStack Query). Inputs: stories.md, domain-entities.md, business-rules.md, frontend-components.md, app-architecture.md.

Simplifications against the architecture (kept inside the approved design): ORM models live in one `core/models.py` (avoids cross-module import cycles; the RequestStatusPort is replaced by direct service calls in a fixed lock order); tables are created at startup with `create_all` instead of Alembic (Simple workflow); the UI kit is one `components/ui/ui.tsx` file.

## Steps
- [x] **Step 1 - Backend foundation**: config, DB, security, errors, enums and models, role dependencies, requirements, env example, app entrypoint, auth-users module (register, login, me), test fixtures and auth tests.
- [x] **Step 2 - Backend business logic and API**: listings, requests, deliveries, history-notifications, admin, expiry job and scheduler, with tests for quantity locking, claim races, expiry.
- [x] **Step 3 - Frontend**: Vite/Tailwind setup, API client, auth context, app shell, UI kit, all role pages, notification bell and pages, dev proxy to port 8000, a unit test.
- [x] **Step 4 - Documentation and deployment**: README, docker-compose for PostgreSQL, .gitignore, unit summary.

## Context
- Stories: US-1 to US-13. Dependencies: PostgreSQL only. Frontend paths: /api/auth, /api/listings, /api/requests, /api/deliveries, /api/history, /api/notifications, /api/admin (backend routers mounted at /auth, /listings ... and the dev proxy strips `/api`).
- Dev wiring: backend on port 8000, frontend on 5173, Vite proxy `/api` -> `http://localhost:8000` with prefix rewrite.

## File to User Story Map

All files below were generated. Story coverage per file is as originally approved (backend foundation and auth: US-1, US-9, US-13; listings: US-2, US-4; requests: US-3, US-5, US-6, US-13; deliveries: US-7, US-8, US-13; history and notifications: US-11, US-12; admin: US-9, US-10; expiry job: US-13; frontend pages by role: US-1 to US-12).

### Backend (Steps 1 and 2)
- code/backend/requirements.txt, .env.example
- code/backend/app/__init__.py, main.py
- code/backend/app/core/{__init__,config,db,security,errors,models,deps}.py
- code/backend/app/auth_users/{__init__,schemas,service,router}.py
- code/backend/app/listings/{__init__,schemas,service,router}.py
- code/backend/app/requests/{__init__,schemas,service,router}.py
- code/backend/app/deliveries/{__init__,schemas,service,router}.py
- code/backend/app/history_notifications/{__init__,schemas,service,router}.py
- code/backend/app/admin/{__init__,service,router}.py
- code/backend/app/expiry_job/{__init__,service,scheduler}.py
- code/backend/tests/{__init__,conftest,test_auth,test_listings_requests,test_deliveries_expiry}.py

### Frontend (Step 3)
- code/frontend/{package.json,vite.config.ts,tsconfig.json,tsconfig.node.json,index.html,tailwind.config.js,postcss.config.js}
- code/frontend/src/{vite-env.d.ts,index.css,main.tsx}
- code/frontend/src/api/{types,client}.ts
- code/frontend/src/lib/{format,format.test}.ts
- code/frontend/src/components/ui/ui.tsx
- code/frontend/src/app/{AuthContext,ProtectedRoute,AppShell,App}.tsx
- code/frontend/src/pages/auth/{Login,Register}.tsx
- code/frontend/src/pages/donor/{MyListings,ListingForm,ListingRequests}.tsx
- code/frontend/src/pages/ngo/{BrowseListings,ListingDetail,MyRequests}.tsx
- code/frontend/src/pages/volunteer/{TaskBoard,MyDeliveries}.tsx
- code/frontend/src/pages/admin/{Dashboard,Users,AllHistory}.tsx
- code/frontend/src/pages/shared/{History,Notifications}.tsx

### Documentation and deployment (Step 4)
- code/README.md, code/.gitignore, code/docker-compose.yml
