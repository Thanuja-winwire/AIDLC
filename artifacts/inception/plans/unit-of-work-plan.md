# Unit of Work Plan: Meridian Learning Portal

## Approach
The approved execution plan splits the portal into two units, built API first:

1. **Portal API** (Node.js, Express, PostgreSQL): accounts, access rules, courses, quizzes, progress, certificates and reporting
2. **Portal Web** (React, TypeScript): the Learner, Instructor and Administrator screens

## Plan Steps
- [x] Define both units and their responsibilities (`unit-of-work.md`)
- [x] Document how the code is organised (`unit-of-work.md`)
- [x] Record dependencies and build order (`unit-of-work-dependency.md`)
- [x] Map stories US-01 to US-13 to the units (`unit-of-work-story-map.md`)
- [x] Check unit boundaries and dependencies
- [x] Confirm every story is assigned

## Decisions Already Settled
- **Grouping:** by application layer (API and web app), as approved in the execution plan.
- **Business rules:** access control, grading, progress and certificate eligibility are enforced by the API.
- **Hosting:** decided in the Release phase.

## Questions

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
