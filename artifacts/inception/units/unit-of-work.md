# Units of Work

The application is split into two units, built in this order.

| Order | Unit | Folder | Depends on |
|---|---|---|---|
| 1 | `backend-api` | `code/backend/` | None |
| 2 | `web-app` | `code/frontend/` | `backend-api` |

## Unit 1: Backend API (`backend-api`)

**Purpose**: Own the data and enforce every rule.

**Responsibilities**
- Register, sign in and sign out users, storing passwords only as salted hashes
- Require sign-in and check ownership on all data endpoints
- Store decisions, options, pros, cons, criteria and ratings
- Calculate totals, percentages, the highest score (including ties) and incomplete options
- Save final decisions with a preserved record of options, criteria, weights and ratings
- Control the Open, Decided and Reviewed statuses
- Identify due and overdue reviews, and store outcomes
- Validate all input on the server

**Done when**: it compiles and starts on its own, and automated tests cover scoring, ownership checks and the decide-and-review flow.

## Unit 2: Web App (`web-app`)

**Purpose**: Let the user record, compare, decide and review.

**Responsibilities**
- Registration and sign-in screens
- Decision list with status and due-review highlighting
- Editing options, pros, cons, criteria and ratings
- Side-by-side comparison of options
- Saving, reopening and reviewing decisions
- Empty, loading and error states, responsive layout and keyboard-accessible forms

**Done when**: it compiles and starts, and a user can complete the flow from creating a decision to reviewing its outcome against the running API.

## Code Organisation

One repository with a separate folder and setup for each unit:

```text
code/
+-- README.md      (how to set up and run both)
+-- backend/       (own dependencies, configuration, source and tests)
+-- frontend/      (own dependencies, configuration, source and tests)
```

There is no shared code package. The units share only the HTTP API contract, which is defined during design.

## Running Locally

The API and the web app run as two processes, started separately. Their default settings must connect without manual changes.
