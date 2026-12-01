# Application Architecture — parking-management-app

## Overview
Single deployable unit: React SPA + FastAPI modular monolith + SQL database (SQLite dev / PostgreSQL prod). Layering: router -> service -> ORM models. JWT auth with role guards (admin, attendant, customer).

```
+-----------------+     HTTPS/JSON     +-------------------------+     +----------+
| React SPA       | -----------------> | FastAPI                 | --> | Database |
| admin/attendant |   JWT bearer       | routers -> services     |     | SQLite / |
| /customer       | <----------------- | -> SQLAlchemy models    |     | Postgres |
+-----------------+                    +-------------------------+     +----------+
```

## Components
Backend: auth, users, areas, slots, vehicles, reservations, parking_records, tariffs, payments, violations, reports, audit, core. Frontend: api client, auth context/guards, admin/attendant/customer sections, shared UI. See `components.md`.

## Methods and services
Signatures in `component-methods.md`; orchestration (Entry, Exit, Reservation, Fee, Payment, Violation, Report, Auth, Audit services) in `services.md`.

## Dependencies
No cycles; all components depend on core and auth guards; workflows described in `component-dependency.md`.

## Cross-cutting decisions
- Security: bcrypt/argon2 hashing, JWT expiry, server-side role checks on every endpoint, Pydantic validation, ORM parameterization, login rate limiting, restricted CORS, generic error messages, secrets via env vars, pinned dependencies.
- Concurrency: transactional slot transitions and reservation overlap checks.
- Time: UTC storage; fees rounded up per hour.
- Layout: `code/backend/app/{core,auth,users,areas,slots,vehicles,reservations,records,tariffs,payments,violations,reports,audit}`, `code/frontend/src/{api,auth,pages/{admin,attendant,customer},components}`.

## Traceability
FR-1..FR-11 and US-1..US-20 are each covered by at least one component (table in `components.md`).
