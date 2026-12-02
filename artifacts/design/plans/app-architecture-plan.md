# Application Design Plan — crm-app

Scope: CRM described in `specs.md` (FR-1 to FR-9), single unit `crm-app` (FastAPI backend + React frontend).

## Plan Checklist
- [ ] Generate components.md
- [ ] Generate component-methods.md
- [ ] Generate services.md
- [ ] Generate component-dependency.md
- [ ] Generate code-map.md
- [ ] Generate app-architecture.md (consolidated)
- [ ] Validate design completeness and consistency

## Questions

## Question 1
How should the backend be layered?

A) Per-module router + service + repository/models (three layers per domain module)

B) Per-module router + service, with SQLAlchemy models accessed directly in services (simpler)

C) Other (please describe after [Answer]: tag below)

[Answer]: B) Per-module router + service, with SQLAlchemy models accessed directly in services (simpler)

## Question 2
How should the frontend be structured and manage server data?

A) Feature folders (one per area), React Router, TanStack Query for API data, Tailwind CSS styling

B) Feature folders, React Router, plain fetch + React context/state, Tailwind CSS styling

C) Feature folders, React Router, TanStack Query, a component library (e.g. MUI)

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Feature folders (one per area), React Router, TanStack Query for API data, Tailwind CSS styling

## Question 3
How should stage history and reminder "due" notifications be produced?

A) Stage history written by the pipeline service on each move; due/overdue reminders computed on query, and the frontend polls a notification-count endpoint

B) Same as A, but with a background scheduler that pre-generates notification records

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Stage history written by the pipeline service on each move; due/overdue reminders computed on query, and the frontend polls a notification-count endpoint
