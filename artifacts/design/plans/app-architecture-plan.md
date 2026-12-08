# Application Design Plan: Laundry Management Application

Scope: 2 units (backend FastAPI, frontend React), 10 stories (US-01 to US-10), 4 roles. Depth: minimal (Simple workflow).

## Checklist
- [ ] Generate components.md (component definitions and responsibilities)
- [ ] Generate component-methods.md (method signatures)
- [ ] Generate services.md (service layer and orchestration)
- [ ] Generate component-dependency.md (dependencies and data flow)
- [ ] Generate code-map.md (exact files, data fields, API fields)
- [ ] Generate app-architecture.md (consolidated)
- [ ] Validate completeness and consistency against stories

## Questions

## Question 1
How should the backend be layered?

A) Router -> service -> SQLAlchemy models (three layers, business rules in services)

B) Router -> SQLAlchemy models directly (rules inside route handlers)

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Router -> service -> SQLAlchemy models (three layers, business rules in services)

## Question 2
How should the frontend manage server data and routing?

A) React Router + plain fetch wrapper with React context for auth

B) React Router + TanStack Query for data fetching, context for auth

C) Other (please describe after [Answer]: tag below)

[Answer]: B) React Router + TanStack Query for data fetching, context for auth

## Question 3
How should the frontend be styled?

A) Tailwind CSS

B) A component library (MUI)

C) Bootstrap plus a small custom stylesheet

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Tailwind CSS

## Question 4
How should delivery tasks be modelled?

A) A separate delivery_tasks table (one pickup and one delivery task per order, each with an assigned partner and completed flag)

B) Partner id columns directly on the order (pickup_partner_id, delivery_partner_id)

C) Other (please describe after [Answer]: tag below)

[Answer]: A) A separate delivery_tasks table (one pickup and one delivery task per order, each with an assigned partner and completed flag)

## Question 5
How should the database schema be created?

A) Create tables on startup (SQLAlchemy create_all), no migrations

B) Alembic migrations

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Create tables on startup (SQLAlchemy create_all), no migrations
