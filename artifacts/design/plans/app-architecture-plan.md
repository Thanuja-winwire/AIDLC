# Application Design Plan: marketplace-platform (single unit)

Scope: Freelancer-Client marketplace (React + FastAPI + SQLAlchemy). Inputs: specs.md, stories.md, unit-of-work.md.

## Plan Checklist
- [ ] Generate components.md (component definitions and responsibilities)
- [ ] Generate component-methods.md (method signatures)
- [ ] Generate services.md (service definitions and orchestration)
- [ ] Generate component-dependency.md (dependency matrix, communication patterns)
- [ ] Generate app-architecture.md (consolidated)
- [ ] Validate completeness and consistency

## Design Questions

## Question 1
How should the backend be layered?

A) Routers -> Services -> SQLAlchemy models directly (simple, no repository layer)

B) Routers -> Services -> Repositories -> Models (extra abstraction)

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Routers -> Services -> SQLAlchemy models directly (simple, no repository layer)

## Question 2
Where should role and ownership checks (e.g. "only the contract's client") live?

A) Reusable FastAPI dependencies for role checks, plus ownership checks inside services

B) Only in routers, per endpoint

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Reusable FastAPI dependencies for role checks, plus ownership checks inside services

## Question 3
How should the frontend manage server state and routing?

A) React Router + a thin fetch/axios API client with simple hooks and React context for auth

B) React Router + TanStack Query for data fetching and caching, context for auth

C) Other (please describe after [Answer]: tag below)

[Answer]: A) React Router + a thin fetch/axios API client with simple hooks and React context for auth

## Question 4
How should API errors be shaped?

A) One consistent JSON envelope `{detail, code}` with proper HTTP status codes

B) FastAPI default `{detail}` only

C) Other (please describe after [Answer]: tag below)

[Answer]: A) One consistent JSON envelope `{detail, code}` with proper HTTP status codes
