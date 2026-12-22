# Code Summary: portal-web (Version 2)

## What was built

| Area | Contents | Stories |
|---|---|---|
| Foundation and sign-in | Project setup, theme, layout, API client, sign-in, registration, route guards, shared screen states | US-01, US-02 |
| Learner | Catalog, course details, My courses, lessons, quizzes, certificates | US-03 to US-06 |
| Instructor | Course list and creation, course editor, lessons, quiz builder, publishing, learner progress | US-07 to US-10 |
| Administrator | User list, staff accounts, editing and deactivation, course oversight and removal | US-11 to US-13 |
| Verification (new) | Public verification page and layout, direct links, lookup call, sign-in page link | US-02, US-14 to US-16 |

The file list is in the version 2 portal-web code generation plan. Setup instructions are in `code/v2/README.md`. Version 1 in `code/` is unchanged.

## Verification page behaviour

- `/verify` and `/verify/:certificateNumber` sit outside both route guards.
- It shows loading, verified, not found, limit reached and failed states. Only the last two offer "Try again".
- An empty ID is not submitted.
- Each view makes one lookup, including in React development mode, so that the visitor's limit is not used up twice as fast.

## Verification status

Version 2 has not been installed, compiled, started, tested or viewed on screen. The tests are written and run in Verify.

## To check in Build and Test and Verify

- Type check, tests and build exit cleanly in `code/v2/web`.
- A signed-out visitor can verify a real certificate through the `/api` proxy.
- The verification and sign-in pages are checked visually at desktop and mobile widths.
- The hosted web app serves `/verify/...` addresses directly.

## Test coverage gaps

The instructor's course list and learner progress screens have no tests of their own.
