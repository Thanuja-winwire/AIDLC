# Application Architecture — crm-app

Consolidates: [components.md](components.md), [component-methods.md](component-methods.md), [services.md](services.md), [component-dependency.md](component-dependency.md). Exact files, data and API: [code-map.md](code-map.md).

## Summary
Single deployable unit with two parts under `code/`:
- **backend/** — FastAPI, SQLAlchemy, JWT auth. Per-module router + service; models used directly in services (no repository layer).
- **frontend/** — React + Vite, React Router, TanStack Query, Tailwind CSS, feature folders.

## Key decisions (from approved plan answers)
1. Backend layering: router + service per module, models accessed directly.
2. Frontend: feature folders, React Router, TanStack Query, Tailwind CSS.
3. Stage history written by the pipeline service on each move; due/overdue reminders computed at query time; frontend polls a notification-count endpoint (no scheduler).

## Cross-cutting
- **Security**: bcrypt hashes, JWT bearer, `require_admin`, ownership scoping in every service (executives see only owned rows).
- **Data**: SQLite in dev, PostgreSQL-ready through the ORM; default admin and pipeline stages seeded on first run.
- **Pagination**: all list endpoints.
- **Local wiring**: backend port 8000, frontend 5173 with Vite proxy for `/api`.

## Requirement coverage
FR-1 auth_users/core · FR-2 customers · FR-3 leads · FR-4 pipeline · FR-5 reminders · FR-6 interactions · FR-7 reports · FR-8 auth_users (users) · FR-9 dashboard.

```
Browser (React) --/api--> FastAPI routers --> services --> SQLAlchemy --> SQLite/PostgreSQL
```
