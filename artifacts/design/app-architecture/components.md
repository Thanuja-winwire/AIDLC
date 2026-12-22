# Components

## Backend API (`code/backend/`)

Express with TypeScript, Prisma and SQLite.

| Component | Purpose | Responsibilities | Interface |
|---|---|---|---|
| HTTP App | Assemble the server | Routing, JSON parsing, security headers, request origin check, error responses | Listens on port 3001 |
| Auth | Accounts and sessions | Register, sign in, sign out, identify the signed-in user | `/api/auth/*`, `requireUser` middleware |
| Decisions | Decision records | Create, list, view, edit, delete, ownership lookup | `/api/decisions` |
| Comparison Content | What is being compared | Options, pros, cons, criteria, ratings | Routes under `/api/decisions/:id` |
| Scoring | Calculate results | Totals, percentages, highest score and ties, incomplete options | Pure functions, no database access |
| Lifecycle | Decide and review | Save the final decision and its snapshot, reopen, record the outcome, work out review state | `/final`, `/reopen`, `/review` |
| Validation | Check input | One schema for each request body | Used by all routes |
| Persistence | Store data | Prisma schema, migrations and client | Used by services only |

## Web App (`code/frontend/`)

React with TypeScript, built with Vite and styled with Tailwind CSS.

| Component | Purpose | Responsibilities | Stories |
|---|---|---|---|
| App Shell | Frame and navigation | Routes, header, sign out, not-found page | US-1 |
| API Client | Talk to the API | Typed requests, cookie handling, error mapping | All |
| Auth Context | Sign-in state | Current user, protected routes, expired session handling | US-1 |
| Auth Pages | Register and sign in | Forms and errors | US-1 |
| Decision List Page | Overview | Status badges, due and overdue highlighting, create, empty and error states | US-2, US-3, US-9 |
| Decision Page | Work on one decision | Title and description, delete with confirmation, sections below | US-2 |
| Options Editor | Options, pros and cons | Add, edit, remove | US-4 |
| Criteria and Ratings Editor | Weighted scoring input | Criteria, weights, rating grid, "5 is most favourable" note | US-5 |
| Comparison View | Side by side results | Ratings, totals, highlight, incomplete marker | US-6 |
| Decide Panel | Final decision | Choose option, rationale, review date, saved record, reopen | US-7, US-8 |
| Review Panel | Outcome | Outcome form and recorded outcome | US-10 |
| UI Kit | Shared look | Button, field, card, badge, dialog, alert, loading skeleton, empty state | All |
