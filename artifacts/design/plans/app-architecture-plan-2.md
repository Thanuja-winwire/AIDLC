# Application Architecture Plan: Meridian Learning Portal (Version 2)

## Scope
Two units from Inception: **portal-api** (Node.js, Express, TypeScript, PostgreSQL), built first, and **portal-web** (React, TypeScript), which uses it over HTTP. The design covers 16 user stories across the Learner, Instructor, Administrator and Visitor personas. Version 2 adds public certificate verification (US-14 to US-16) and changes US-02 and US-06.

## Proposed Approach
- portal-api is organised by feature (accounts, users, courses, quizzes, learning, certificates, verification, reporting), each with routes and, where needed, a service for the rules and a repository for data access.
- Access control (signed in, role, ownership) is applied on the server for every protected request. The verification lookup is the one added public route that returns learner information, and it has its own lookup limit.
- portal-web is organised by role area plus one public verification area, with one shared API client and shared screen states (loading, empty, error).
- No database schema change: certificates already store the issued learner name, course title, completion date and a unique number.
- Detailed business rules, including the exact lookup limit, are left to Functional Design.

## Plan
- [x] Update `components-2.md` with the verification components
- [x] Update `component-methods-2.md` with the verification methods
- [x] Update `services-2.md` with the verification service and flows
- [x] Update `component-dependency-2.md` with the new dependencies and public request flow
- [x] Update `app-architecture-2.md`, including the public endpoint in the API contract
- [x] Check the design covers all 16 stories and is consistent

## Design Questions
The version 1 answers still apply. No new questions were raised for this stage; the version 2 choices are listed under Key Decisions in `app-architecture-2.md` for review.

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
