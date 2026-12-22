# Application Architecture Plan: Meridian Learning Portal

## Scope
Two units from Inception: **portal-api** (Node.js, Express, TypeScript, PostgreSQL), built first, and **portal-web** (React, TypeScript), which uses it over HTTP. The design covers the 13 user stories across the Learner, Instructor and Administrator roles.

## Proposed Approach
- portal-api is organised by feature (accounts, users, courses, quizzes, learning, certificates, reporting), each with routes, a service for the rules and a repository for data access.
- Access control (signed in, role, ownership) is applied on the server for every protected request.
- portal-web is organised by role area, with one shared API client and shared screen states (loading, empty, error).
- Detailed business rules are left to Functional Design.

## Plan
- [x] Generate `components.md` with component definitions and responsibilities
- [x] Generate `component-methods.md` with method signatures and input and output types
- [x] Generate `services.md` with service definitions and how they work together
- [x] Generate `component-dependency.md` with dependencies, communication and data flow
- [x] Generate `app-architecture.md` consolidating the design, including the API endpoint contract
- [x] Check the design covers all 13 stories and is consistent

## Design Questions

## Question 1
How should signed-in sessions work between the web app and the API?

A) Server-side sessions stored in PostgreSQL, with a secure HTTP-only cookie, so sign-out and deactivation take effect immediately (Recommended)

B) Signed tokens (JWT) in an HTTP-only cookie, with the user's active status checked on each request

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Server-side sessions stored in PostgreSQL, with a secure HTTP-only cookie, so sign-out and deactivation take effect immediately (Recommended)

## Question 2
How should the API access the database?

A) Prisma, with typed queries and managed schema migrations (Recommended)

B) Knex query builder with migrations

C) Plain SQL using the `pg` driver

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Prisma, with typed queries and managed schema migrations (Recommended)

## Question 3
Which UI approach should the web app use?

A) MUI component library, with ready-made accessible components and a custom theme (Recommended)

B) Tailwind CSS with custom components

C) Ant Design component library

D) Other (please describe after [Answer]: tag below)

[Answer]: A) MUI component library, with ready-made accessible components and a custom theme (Recommended)
