# Application Design Plan — Meridian Learning Portal

**Scope**: Whole app, 2 units (backend FastAPI, frontend React). Version 1. Inputs: specs.md, stories.md (US-01..US-11), unit-of-work.md.

## Plan Checklist
- [ ] Generate components.md
- [ ] Generate component-methods.md
- [ ] Generate services.md
- [ ] Generate component-dependency.md
- [ ] Generate code-map.md (exact files, data fields, API fields)
- [ ] Generate app-architecture.md (consolidated)
- [ ] Validate completeness and consistency against US-01..US-11

## Questions

## Question 1
How should the backend be layered?

A) Router → service → ORM models (thin routers, business logic in services) (Recommended)

B) Router → service → repository → ORM models (extra repository layer)

C) Routers with logic inline (no service layer)

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Router → service → ORM models (thin routers, business logic in services) (Recommended)

## Question 2
How should the backend modules be organized on disk?

A) By feature (auth, courses, enrollment, assessments, certificates, admin), each with router/service/schemas (Recommended)

B) By layer (all routers together, all services together, all models together)

C) Other (please describe after [Answer]: tag below)

[Answer]: A) By feature (auth, courses, enrollment, assessments, certificates, admin), each with router/service/schemas (Recommended)

## Question 3
How should the frontend manage server data and routing?

A) React Router + a small fetch API client + React Query for server state (Recommended)

B) React Router + plain fetch/useEffect with context for auth only

C) Redux Toolkit (RTK Query)

D) Other (please describe after [Answer]: tag below)

[Answer]: A) React Router + a small fetch API client + React Query for server state (Recommended)

## Question 4
Which UI styling approach should the frontend use?

A) Tailwind CSS (Recommended)

B) MUI component library

C) Bootstrap plus a custom stylesheet

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Tailwind CSS (Recommended)

## Question 5
How should auth tokens be issued and held?

A) JWT access token, sent as Bearer header, kept in localStorage (simple) (Recommended)

B) JWT in an httpOnly cookie

C) Other (please describe after [Answer]: tag below)

[Answer]: A) JWT access token, sent as Bearer header, kept in localStorage (simple) (Recommended)

## Question 6
Which library should generate the certificate PDF?

A) ReportLab (Recommended)

B) fpdf2

C) WeasyPrint (HTML to PDF)

D) Other (please describe after [Answer]: tag below)

[Answer]: A) ReportLab (Recommended)

## Question 7
When should the certificate be issued?

A) Automatically inside the service call that completes the last lesson or passes the assessment, idempotently (Recommended)

B) Learner clicks a "Claim certificate" button once eligible

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Automatically inside the service call that completes the last lesson or passes the assessment, idempotently (Recommended)
