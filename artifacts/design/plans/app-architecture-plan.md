# Application Design Plan

Scope: single unit `warranty-service-platform` (Spring Boot backend, React frontend, PostgreSQL). Inputs: specs.md, stories.md, unit-of-work.md.

## Plan Checklist
- [x] Generate components.md (component definitions and responsibilities)
- [x] Generate component-methods.md (method signatures)
- [x] Generate services.md (service definitions and orchestration)
- [x] Generate component-dependency.md (dependencies and communication)
- [x] Generate app-architecture.md (consolidated view)
- [x] Validate design completeness and consistency

## Questions

## Question 1
How should the backend be organized internally?

A) Layered by type (controller, service, repository, domain, security packages)

B) Package by feature (auth, product, request, parts, history, admin), each with its own layers

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Layered by type (controller, service, repository, domain, security packages)

## Question 2
How should the REST API expose the request lifecycle (status changes)?

A) One endpoint per action (assign, schedule, start, complete, cancel)

B) A single status-transition endpoint that validates allowed transitions per role

C) Other (please describe after [Answer]: tag below)

[Answer]: A) One endpoint per action (assign, schedule, start, complete, cancel)

## Question 3
How should the Service History be produced?

A) Derived on read from ServiceRequest, StatusHistory and PartUsage records

B) Stored as a separate denormalized history table written on each change

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Derived on read from ServiceRequest, StatusHistory and PartUsage records

## Question 4
How should the React frontend manage server data and routing?

A) React Router with React Query for server state and an auth context

B) React Router with plain fetch/axios and an auth context

C) Other (please describe after [Answer]: tag below)

[Answer]: A) React Router with React Query for server state and an auth context

## Question 5
How should API errors and validation be reported?

A) Consistent JSON error body (code, message, field errors) via a global exception handler

B) Default Spring Boot error responses

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Consistent JSON error body (code, message, field errors) via a global exception handler
