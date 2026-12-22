# Unit of Work Plan: Meridian Learning Portal (Version 2)

## Approach
The portal stays split into the same two units, built API first. Version 2 adds public certificate verification to both and creates no new unit.

1. **Portal API** (Node.js, Express, PostgreSQL): accounts, access rules, courses, quizzes, progress, certificates, reporting and the public certificate lookup with its limit
2. **Portal Web** (React, TypeScript): the Learner, Instructor and Administrator screens and the public verification page

## Plan Steps
- [x] Re-evaluate the two units for the new scope (`unit-of-work-2.md`)
- [x] Keep the code organisation and record the version 2 code location (`unit-of-work-2.md`)
- [x] Update dependencies and the integration contract (`unit-of-work-dependency-2.md`)
- [x] Map stories US-01 to US-16 to the units (`unit-of-work-story-map-2.md`)
- [x] Check unit boundaries and dependencies
- [x] Confirm every story is assigned

## Decisions Already Settled
- **Grouping:** by application layer (API and web app), as approved in the version 2 execution plan.
- **Business rules:** access control, grading, progress, certificate eligibility, verification results and the lookup limit are enforced by the API.
- **Hosting:** decided in the Release phase.

## Questions
The new scope raises no new unit questions. The version 1 answers below still apply.

## Question 1
How should the code for the two units be organised?

A) One repository with separate `api` and `web` folders, installed and run independently (Recommended)

B) One repository using npm workspaces, with a third shared package for common types

C) Other (please describe after [Answer]: tag below)

[Answer]: A) One repository with separate `api` and `web` folders, installed and run independently (Recommended)

## Question 2
How should the two units run once built?

A) As two separate applications, with the web app calling the API (Recommended)

B) As one application, with the API also serving the built web app

C) Other (please describe after [Answer]: tag below)

[Answer]: A) As two separate applications, with the web app calling the API (Recommended)

## Question 3
How should the work be ordered?

A) Complete the Portal API first, then the Portal Web (Recommended, matches the execution plan)

B) Build by journey (accounts, then learner, instructor and administrator), covering API and web together for each

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Complete the Portal API first, then the Portal Web (Recommended, matches the execution plan)
