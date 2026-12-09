# Services — Meridian Learning Portal

Each backend feature has a `service.py` holding all business logic. Routers are thin: validate input (Pydantic schemas), resolve dependencies, call one service function, return the schema.

## Service responsibilities
| Service | Owns | Calls |
|---|---|---|
| auth.service | Accounts, credentials, token issue | core.security |
| courses.service | Course and lesson authoring, catalog | — |
| enrollment.service | Enrollment, lesson completion, progress | certificates.service |
| assessments.service | Assessment authoring, grading, attempts | certificates.service |
| certificates.service | Eligibility, issuance, PDF | — |
| instructor.service | Roster read model | enrollment.service (progress), assessments.service (scores) |
| admin.service | User and course administration, totals | — |

## Orchestration pattern: certificate issuance (plan Q7)
1. `complete_lesson` marks the lesson complete, then calls `evaluate_and_issue(enrollment)`.
2. `submit_attempt` stores the graded attempt; if passed, calls `evaluate_and_issue(enrollment)`.
3. `evaluate_and_issue` checks: all lessons complete AND (no assessment OR a passing attempt exists). If eligible and no certificate exists for the enrollment, creates one with a unique `certificate_code`; otherwise returns the existing one. A unique constraint on `enrollment_id` makes it idempotent.
4. Issuing happens in the same DB transaction as the triggering write.

## Cross-cutting
- Transactions: one session per request (`get_db`); services commit.
- Errors: services raise `AppError(status, detail)`; a handler returns `{detail}`.
- Auth: JWT bearer (HS256), `sub` = user id, `role` claim; the role is re-read from the DB on each request so role changes apply immediately.
