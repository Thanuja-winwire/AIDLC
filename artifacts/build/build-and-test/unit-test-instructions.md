# Unit Test Execution

These tests have not been run yet. Build both units first (see the build instructions).

## Backend API

The tests include API tests that use a real SQLite database (`prisma/test.db`), rebuilt from the migrations on each run. No server needs to be running.

```bash
cd code/backend
npm test
npm run coverage
```

For CI, with a JUnit report:

```bash
cd code/backend
npx prisma generate
npx vitest run --coverage --reporter=default --reporter=junit --outputFile=test-results/junit.xml
```

| Test file | Covers |
|---|---|
| `scoring.test.ts`, `reviewState.test.ts`, `schemas.test.ts` | Scoring, review-due logic, input validation |
| `auth.test.ts` | Accounts and sessions |
| `decisions.test.ts`, `content.test.ts` | Decisions, options, points, criteria, ratings |
| `lifecycle.test.ts` | Final decision, reopen, outcome review |

## Web app

```bash
cd code/frontend
npm test
npm run coverage
```

For CI, with a JUnit report:

```bash
cd code/frontend
npx vitest run --coverage --coverage.include='src/**/*.{ts,tsx}' \
  --coverage.reporter=text --coverage.reporter=json-summary --coverage.reporter=html \
  --reporter=default --reporter=junit --outputFile=test-results/junit.xml
```

## Expected results

- All tests pass with no failures.
- No coverage percentage is set as a requirement. Report the measured figure.
- The requirements call for tests of scoring, ownership checks and the decide-and-review flow. All three must run and pass.

## Reports

In each unit: `test-results/junit.xml` and `coverage/`.

## If tests fail

Read the first failure, fix the code (or the test, if it contradicts the requirements), and rerun that file with `npx vitest run tests/<file>`.
