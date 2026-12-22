# Unit Test Execution (Version 2)

Complete the build instructions first. Unit tests need no database.

## Run the Tests

### portal-api

```bash
cd code/v2/api
npx vitest run --coverage \
  --reporter=default --reporter=junit --outputFile.junit=test-results.xml
```

### portal-web

```bash
cd code/v2/web
npx vitest run --coverage --coverage.reporter=text --coverage.reporter=json-summary \
  --reporter=default --reporter=junit --outputFile.junit=test-results.xml
```

## What Is Covered

| Unit | Test files in `tests/` | Areas |
|---|---|---|
| portal-api | `accessControl`, `accountService`, `userService` | Roles, sign-in, user administration |
| portal-api | `courseService`, `quizService`, `grading`, `validation` | Courses, quizzes, grading, input checks |
| portal-api | `learningService`, `certificateService`, `reportingService` | Progress, certificates and PDFs, reporting |
| portal-api | `verificationService`, `verificationRoutes`, `lookupLimiter`, `config` | Certificate lookup, public endpoint, lookup limit, settings |
| portal-web | `client`, `auth` | API client, sign-in, registration |
| portal-web | `learner` | Learner screens |
| portal-web | `courseEditor`, `admin` | Course editing, administrator screens |
| portal-web | `verification` | Public verification page |

## Expected Results

- Every test passes, with no failures. This includes all version 1 tests, which confirms existing behaviour still works.
- Coverage is reported for both units. No minimum percentage has been set.

## Reports

| Report | Location, in each unit folder |
|---|---|
| JUnit results | `test-results.xml` |
| Coverage summary | `coverage/coverage-summary.json` |

## Known Gaps

The instructor's course list and learner progress screens have no tests of their own.

## If Tests Fail

1. Read the failing test name and assertion.
2. Decide whether the code or the test disagrees with the approved design.
3. Fix it in `code/v2/` and rerun that unit's tests, type check and build.
