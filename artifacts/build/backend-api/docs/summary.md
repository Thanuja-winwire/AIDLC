# Backend API: Unit Summary

## Built

| Area | Contents | Stories |
|---|---|---|
| Accounts | Register, sign in, sign out, server-side sessions | US-1 |
| Decisions | Create, list, view, edit, delete, ownership checks | US-2, US-3 |
| Comparison | Options, pros, cons, weighted criteria, ratings, scoring | US-4, US-5, US-6 |
| Lifecycle | Final decision with snapshot, reopen, outcome review | US-7, US-8, US-10 |
| Reminders | Due and overdue review state | US-9 |

The code is in `code/backend/`; see its README to run it.

## Implementation notes

- Each change to a decision runs in a transaction whose first statement is a write, so two requests cannot both pass the status check.
- Nested ids are checked before status, so an id from another decision returns "not found".
- A request without an `Origin` header is accepted, as it does not come from a browser page.
- A final decision naming an option outside the decision returns a validation error on `optionId`.

## Verification status

Tests are written but have not been run, and the code has not been compiled or started. There is no lock file yet, so dependency versions are resolved at install time.
