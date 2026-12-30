# SkillTrack Application Architecture Plan

## Scope

Component-level design for `skilltrack-api` (FastAPI) and `skilltrack-web` (React, TypeScript), covering the 12 approved user stories. Detailed business rules follow in Functional Design.

## Plan

- [x] Confirm the design decisions below
- [x] Generate `components.md` with component definitions, responsibilities and interfaces
- [x] Generate `component-methods.md` with method signatures and input/output types
- [x] Generate `services.md` with service definitions and orchestration
- [x] Generate `component-dependency.md` with the dependency matrix, communication patterns and data flow
- [x] Generate `app-architecture.md`, consolidating the four documents above
- [x] Validate design completeness and consistency against all 12 stories

## Questions

## Question 1
Should managers and administrators also have the employee features (own skills profile, assigned training, progress) for themselves?

A) Yes, every signed-in user has them, and role adds manager or admin features on top (Recommended)

B) Managers have them, but administrators do not

C) No, only users with the Employee role have them

X) Other (please describe after [Answer]: tag below)

[Answer]: A) Yes, every signed-in user has them, and role adds manager or admin features on top (Recommended)

## Question 2
How should the web app keep a user signed in?

A) For the browser tab session, so a page refresh keeps you signed in and closing the tab signs you out (Recommended)

B) Across browser restarts until the token expires

C) In memory only, so a page refresh requires signing in again

X) Other (please describe after [Answer]: tag below)

[Answer]: A) For the browser tab session, so a page refresh keeps you signed in and closing the tab signs you out (Recommended)

## Question 3
How should the API be organised internally?

A) Routes, then services holding business rules, then database models, without a separate repository layer (Recommended)

B) Routes, services and a separate repository layer for all database access

C) Routes that work with database models directly, with no service layer

X) Other (please describe after [Answer]: tag below)

[Answer]: A) Routes, then services holding business rules, then database models, without a separate repository layer (Recommended)
