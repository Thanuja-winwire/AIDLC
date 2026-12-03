# Application Design Plan — Personal Expense Tracker

Scope: single unit `expense-tracker` (FastAPI + SQLite backend, React frontend), covering US-1 to US-6 and FR-1 to FR-8.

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

A) Routers -> services -> SQLAlchemy models (separate service layer for business logic)

B) Routers call SQLAlchemy models directly (thinnest possible)

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Routers -> services -> SQLAlchemy models (separate service layer for business logic)

## Question 2
How should the frontend be structured and styled?

A) React + Vite + React Router, Tailwind CSS, Recharts for charts

B) React + Vite + React Router, a component library (e.g. MUI) with its charts

C) Other (please describe after [Answer]: tag below)

[Answer]: A) React + Vite + React Router, Tailwind CSS, Recharts for charts

## Question 3
Where should monthly/category aggregation happen?

A) In the backend with SQL aggregation, exposed by summary endpoints

B) In the frontend from the full expense list

C) Other (please describe after [Answer]: tag below)

[Answer]: A) In the backend with SQL aggregation, exposed by summary endpoints

## Question 4
How should the frontend store the JWT?

A) localStorage with an Authorization Bearer header (simple)

B) HttpOnly cookie set by the backend

C) Other (please describe after [Answer]: tag below)

[Answer]: B) HttpOnly cookie set by the backend
