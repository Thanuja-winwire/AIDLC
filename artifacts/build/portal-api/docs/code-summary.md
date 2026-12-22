# Code Summary: portal-api

## What was built

| Area | Contents | Stories |
|---|---|---|
| Foundation | Project setup, configuration, data model, first migration, errors, validation, data access | US-01 to US-13 |
| Accounts and users | Registration, sign-in, sessions, staff accounts, deactivation, first administrator script | US-01, US-02, US-11, US-12 |
| Courses and quizzes | Courses, lessons, publishing, removal, quiz building and grading | US-05, US-07, US-08, US-09, US-13 |
| Learning and certificates | Catalog, enrollment, lesson completion, progress, certificate PDF | US-03, US-04, US-06 |
| Reporting | Learner progress per course | US-10 |

The endpoint contract used by portal-web is in `artifacts/design/app-architecture/app-architecture.md`. The file list is in the portal-api code generation plan. Setup instructions are in `code/api/README.md`.

## Verification status

Nothing has been installed, compiled, started or tested. The unit tests and the end-to-end test are written and run in Verify.

## To check in Build and Test and Verify

- Type check and build exit cleanly.
- The hand-written migration applies to a real PostgreSQL database and matches the Prisma schema.
- The API starts, and sign-in works against a real database, not only the health check.
- Dependency versions are ranges and there is no lock file yet.

## Known limitations

- Certificate PDFs display Latin characters only.
- A certificate earned because an instructor removed a lesson or quiz does not appear in the progress report until that learner next visits.

## For Release

`prisma` and `tsx` are development dependencies, and installation runs `prisma generate`. A production install that omits development dependencies will not work as configured.
