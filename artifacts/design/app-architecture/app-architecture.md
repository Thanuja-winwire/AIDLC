# Application Architecture

## Overview

A locally run decision tracker built as two units: an API that owns the data and rules, and a web app that uses it. It covers FR-1 to FR-14 and US-1 to US-10.

```text
+-----------------+   HTTP /api   +------------------+       +--------+
| web-app         | ------------> | backend-api      | ----> | SQLite |
| code/frontend/  | <------------ | code/backend/    | <---- |  file  |
| port 5173       |     JSON      | port 3001        |       +--------+
+-----------------+               +------------------+
```

## Technology Decisions

| Area | Choice |
|---|---|
| Web app | React, TypeScript, Vite, Tailwind CSS, our own small component set, React Router |
| API | Node.js, Express, TypeScript |
| Database | SQLite through Prisma |
| Sign-in | Server-side sessions in an HTTP-only cookie |
| Passwords | Salted hashes with `bcryptjs` |
| Validation | `zod` |

## Structure

**API layers**: routes, then services, then Prisma. Services are `AuthService`, `DecisionService`, `ContentService` and `LifecycleService`. Scoring is a set of pure functions, so it can be tested on its own.

**Web app**: pages for sign-in, the decision list and a single decision (options, criteria and ratings, comparison, decide, review), built on a shared UI Kit and one API Client.

See `components.md` for responsibilities and `component-methods.md` for signatures.

## Key Design Points

- **Ownership**: every query is limited to the signed-in user. Another user's decision returns "not found".
- **Scoring**: calculated by the API only; the web app displays the results.
- **Preserved record**: saving a final decision stores a snapshot of the comparison, so the record stays as it was.
- **Consistent updates**: every change returns the full updated decision.
- **Atomic lifecycle**: decide and review save data and status together.
- **Local wiring**: the web server forwards `/api` to the API, so default settings connect without changes.

See `services.md` for orchestration and `component-dependency.md` for the full HTTP contract.

## Left to Functional Design

- Whether options and ratings can be edited after a decision is saved without reopening it
- What happens to the saved record when a decision is reopened
- Input length limits and password rules
