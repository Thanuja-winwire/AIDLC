# Code Summary: portal-api (Version 2)

## What was built

| Area | Contents | Stories |
|---|---|---|
| Foundation | Project setup, configuration, data model, first migration, errors, validation, data access | US-01 to US-13 |
| Accounts and users | Registration, sign-in, sessions, staff accounts, deactivation, first administrator script | US-01, US-02, US-11, US-12 |
| Courses and quizzes | Courses, lessons, publishing, removal, quiz building and grading | US-05, US-07, US-08, US-09, US-13 |
| Learning and certificates | Catalog, enrollment, lesson completion, progress, certificate PDF | US-03, US-04, US-06 |
| Reporting | Learner progress per course | US-10 |
| Certificate verification (new) | Public lookup, lookup limit, verification address on PDFs | US-02, US-06, US-14 to US-16 |

## Version 2 changes

| Change | Detail |
|---|---|
| `GET /api/verify/:certificateNumber` | Public, returns four fields, not cached, never reads a session |
| Lookup limit | 10 per client address in any 60 seconds, held in memory |
| Certificate PDF | Prints the verification page address. Very long names and titles are made smaller to stay on one page |
| Settings | `VERIFICATION_URL` (required in production) and `TRUST_PROXY_HOPS` |
| Database | No schema change or migration |
| Tests | New tests for the lookup, limit and settings; PDF tests and the end-to-end test extended |

Version 2 code is in `code/v2/api/`. The version 1 code is unchanged. The endpoint contract is in `artifacts/design/app-architecture/app-architecture-2.md`, and setup instructions are in `code/v2/api/README.md`.

## Verification status

Nothing in version 2 has been installed, compiled, started or tested. The tests run in Verify.

## To check in Build and Test and Verify

- Type check and build of `code/v2/api` exit cleanly.
- The API starts, sign-in works against a real database, and a lookup returns an issued certificate.
- The Verify pipeline currently points at the version 1 code and needs to point at `code/v2/`.
- Dependency versions are ranges and there is no lock file yet.

## Known limitations

- Lookup counts reset on restart and are not shared between API instances.
- A visitor who can change network address gets a new allowance.
- Certificate PDFs display Latin characters only.
- A certificate earned because an instructor removed a lesson or quiz does not appear in the progress report until that learner next visits.

## For Release

- Set `VERIFICATION_URL` to the hosted web app's `/verify` page.
- Set `TRUST_PROXY_HOPS` to the number of proxies in front of the API.
- `prisma` and `tsx` are development dependencies, and installation runs `prisma generate`. A production install that omits development dependencies will not work as configured.
