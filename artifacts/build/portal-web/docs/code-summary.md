# Code Summary: portal-web

## What was built

| Area | Contents | Stories |
|---|---|---|
| Foundation and sign-in | Project setup, theme, layout, API client, sign-in, registration, route guards, shared screen states | US-01, US-02 |
| Learner | Catalog, course details, My courses, lessons, quizzes, certificates | US-03 to US-06 |
| Instructor | Course list and creation, course editor, lessons, quiz builder, publishing, learner progress | US-07 to US-10 |
| Administrator | User list, staff accounts, editing and deactivation, course oversight and removal | US-11 to US-13 |

The file list is in the portal-web code generation plan. Setup instructions are in `code/README.md`.

Step 3 also added `updateUser` to the sign-in context, so the header updates when administrators edit their own details.

## Verification status

Nothing has been installed, compiled, started, tested or viewed on screen. The tests are written and run in Verify.

## To check in Build and Test and Verify

- Type check, tests and build exit cleanly.
- The web app and API run together through the `/api` proxy, starting with administrator sign-in.
- Each role's main flow works against a real database.
- Screens are checked visually at desktop and mobile widths.
- Dependency versions are ranges and there is no lock file yet.

## Test coverage gaps

The instructor's course list and learner progress screens have no tests of their own.
