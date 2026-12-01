# Application Design Plan: food-rescue-platform

**Scope**: Single unit (modular monolith): React frontend and FastAPI backend on PostgreSQL, with 7 modules: auth-users, listings, requests, deliveries, expiry-job, history-notifications, admin.
**Inputs**: specs.md, stories.md (US-1 to US-13), unit-of-work.md

## Execution Checklist
- [ ] Step 1: Answer the design questions below
- [ ] Step 2: Generate components.md (components and responsibilities)
- [ ] Step 3: Generate component-methods.md (method signatures)
- [ ] Step 4: Generate services.md (orchestration)
- [ ] Step 5: Generate component-dependency.md (dependencies and data flow)
- [ ] Step 6: Generate app-architecture.md (consolidated)
- [ ] Step 7: Validate completeness and consistency against the stories

## Design Questions

## Question 1
How should the backend be structured internally?

A) Layered per module: router, service, repository, models (Recommended)

B) Router plus service only, with SQLAlchemy models used directly in services

C) Domain-driven design with aggregates and domain events

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Layered per module: router, service, repository, models (Recommended)

## Question 2
How should the expiry background job run?

A) In-process scheduler (APScheduler) started with the FastAPI app (Recommended)

B) A separate worker process using the same codebase

C) Database-level scheduled job (pg_cron)

D) Other (please describe after [Answer]: tag below)

[Answer]: A) In-process scheduler (APScheduler) started with the FastAPI app (Recommended)

## Question 3
How should notifications reach the client?

A) Polling the notifications endpoint every 30 to 60 seconds (Recommended)

B) Server-Sent Events or WebSocket push

C) Fetch on page load only

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Polling the notifications endpoint every 30 to 60 seconds (Recommended)

## Question 4
How should the frontend be organized and manage server state?

A) React with TypeScript, React Router, TanStack Query, and pages per role (Recommended)

B) React with Redux Toolkit and RTK Query

C) React with plain context and fetch

D) Other (please describe after [Answer]: tag below)

[Answer]: A) React with TypeScript, React Router, TanStack Query, and pages per role (Recommended)

## Question 5
How should concurrency-safe claiming and quantity reservation be done?

A) Database transactions with row-level locks (SELECT ... FOR UPDATE) (Recommended)

B) Optimistic locking with a version column and retry

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Database transactions with row-level locks (SELECT ... FOR UPDATE) (Recommended)
