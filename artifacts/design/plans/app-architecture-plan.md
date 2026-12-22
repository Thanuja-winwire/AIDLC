# Application Architecture Plan

## Scope

A decision tracking application in two units, built in this order:

1. `backend-api` (`code/backend/`): data, rules and the HTTP API
2. `web-app` (`code/frontend/`): the screens, using the API

It covers requirements FR-1 to FR-14 and user stories US-1 to US-10.

## Already Settled

- React with TypeScript for the web app, a Node.js API and SQLite for local use (proposed in the requirements)
- Scoring, status and ownership rules are enforced by the API
- Only the API reads or writes the database
- The two units share no code package, only the HTTP contract

## Plan Steps

- [x] Review the requirements, user stories and units
- [x] Define components and their responsibilities (`components.md`)
- [x] Define method signatures (`component-methods.md`)
- [x] Define services and how they work together (`services.md`)
- [x] Define dependencies, data flow and the API contract (`component-dependency.md`)
- [x] Combine these into one architecture document (`app-architecture.md`)
- [x] Check the design is complete and consistent with the stories

## Questions

The answers set the technology for both units, since there is no separate NFR stage.

## Question 1
How should users stay signed in?

A) Server-side session with a secure, HTTP-only cookie; signing out ends it immediately (Recommended)

B) Signed token (JWT) in an HTTP-only cookie; no session storage, but a copied token stays valid until it expires

C) Signed token (JWT) stored by the browser app and sent in a request header

X) Other (please describe after [Answer]: tag below)

[Answer]: A) Server-side session with a secure, HTTP-only cookie; signing out ends it immediately (Recommended)

## Question 2
How should the API be built?

A) Express with TypeScript and Prisma for database access (Recommended)

B) Express with TypeScript and hand-written SQL, with fewer dependencies

C) NestJS with TypeScript and Prisma, with more structure and more setup

X) Other (please describe after [Answer]: tag below)

[Answer]: A) Express with TypeScript and Prisma for database access (Recommended)

## Question 3
How should the web app be styled?

A) Vite with Tailwind CSS and a small set of our own components (Recommended)

B) Vite with the MUI component library

C) Vite with hand-written CSS

X) Other (please describe after [Answer]: tag below)

[Answer]: A) Vite with Tailwind CSS and a small set of our own components (Recommended)
