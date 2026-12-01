# Application Architecture: food-rescue-platform

## 1. Decisions (from approved plan)
| Topic | Decision |
|---|---|
| Backend structure | Layered per module: router, service, repository, models |
| Expiry job | In-process APScheduler started with FastAPI |
| Notifications | Client polling every 30-60 s |
| Frontend | React + TypeScript, React Router, TanStack Query, pages per role |
| Concurrency | Transactions with row-level locks (SELECT ... FOR UPDATE) |

## 2. Overview
A single deployable unit: a FastAPI backend with 7 modules plus a shared core, and a React SPA, on PostgreSQL.

## 3. Components
Backend: auth-users, listings, requests, deliveries, expiry-job, history-notifications, admin, core.
Frontend: app-shell, api-client, auth-pages, donor-pages, ngo-pages, volunteer-pages, admin-pages, ui-kit.
(Details in components.md.)

## 4. Layout
```
code/backend/app/
  core/            config, db, security, errors, time
  auth_users/      router, service, repository, models, schemas
  listings/        (same)
  requests/        (same)
  deliveries/      (same)
  expiry_job/      service, scheduler
  history_notifications/  (same)
  admin/           router, service
  main.py
code/backend/migrations/  Alembic
code/backend/tests/
code/frontend/src/
  app/ api/ pages/{auth,donor,ngo,volunteer,admin}/ components/ui/
```

## 5. Key methods and services
See component-methods.md and services.md. Core services: AuthService, ListingService, RequestService, DeliveryService, ExpiryService, NotificationService, HistoryService, AdminService.

## 6. Dependencies and flows
See component-dependency.md. Requests and deliveries are linked via a RequestStatusPort to avoid circular imports.

## 7. Cross-cutting
- Security: JWT, bcrypt/argon2 hashing, role dependency on every route.
- Validation: Pydantic schemas; UTC timestamps.
- Errors: consistent JSON error shape; 409 for claim/quantity conflicts.
- API contract: frontend paths must match router prefixes exactly (/auth, /listings, /requests, /deliveries, /history, /notifications, /admin), with a dev proxy from the frontend to the backend.

## 8. Story coverage
| Stories | Components |
|---|---|
| Auth, approval (donor, NGO, admin) | auth-users, admin |
| Listings and availability | listings |
| Requests, approval, scheduling | requests |
| Delivery claim and status | deliveries |
| Expiry | expiry-job |
| History, notifications | history-notifications |
| Edge cases (US-13) | requests locks, deliveries first-claim, expiry-job |
