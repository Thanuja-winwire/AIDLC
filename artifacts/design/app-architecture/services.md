# Services

The API has three layers: **routes** (validate input and shape responses), **services** (rules and orchestration) and **persistence** (Prisma). Routes never access the database directly.

| Service | Responsibilities | Uses |
|---|---|---|
| `AuthService` | Accounts, password hashing, sessions | Prisma |
| `DecisionService` | Decision records, ownership, building the full decision view | Prisma, Scoring, `reviewState` |
| `ContentService` | Options, pros, cons, criteria, ratings | Prisma, `DecisionService` |
| `LifecycleService` | Decide, reopen, review | Prisma, `DecisionService`, Scoring |
| `Scoring` | Pure calculations | Nothing |

## Orchestration

**Every decision request**: `requireUser`, then validate input, then `requireOwned`, then apply the change, then return the fresh `DecisionDetail`. A decision that is missing and one owned by another user both return "not found". Nested items must also belong to the decision in the path.

**Save a final decision**: check ownership and status, check the chosen option, copy options, pros, cons, criteria, weights, ratings and scores into a snapshot, then save the record and set the status to Decided in one database transaction.

**Record a review**: check ownership and status, then save the outcome and set the status to Reviewed in one transaction.

## Sessions

- A random token is sent in an HTTP-only, `SameSite=Lax` cookie. The database stores only a hash of it.
- Signing out deletes the session, so it ends immediately.
- Sessions expire after 7 days. The cookie is marked `Secure` in production.

## Cross-cutting

| Concern | Approach |
|---|---|
| Passwords | Salted hash with `bcryptjs` |
| Validation | `zod` schemas on every request body |
| Forged requests | Same-site cookie, plus changes are rejected from an unexpected origin |
| Errors | One error handler; internal details are never returned |
| Dates | Review dates are calendar dates (`YYYY-MM-DD`); "today" is the local date of the machine running the API |
