# Unit Test Execution

Run for each folder separately (`code/aidlc`, `code/aidlc-test`).

## Backend
```bash
cd <F>/backend
pytest --cov=app --cov-report=term-missing --cov-report=xml
```
- `code/aidlc/backend/tests`: test_core, test_auth_api, test_enrollment_api, test_learning_api, test_instructor_api, test_assessments_api (US-09, US-01, US-05, US-04, US-08).
- `code/aidlc-test/backend/tests`: test_main, test_rbac, test_courses_api/units, test_assessments_api/service, test_certificates_api, test_instructor_api/service, test_admin_api/units, test_us7_acceptance (US-03, US-02, US-07, US-10, US-06, US-11).
- Expected: all tests pass, 0 failures. Coverage target: 80% of `app`.
- Lint: `ruff check app tests`.

## Frontend
```bash
cd <F>/frontend
npm install
npx vitest run --coverage
```
- `code/aidlc/frontend/tests`: Badge, LessonView, MyCourses, app, assessment-editor, auth, foundation, instructor-courses.
- `code/aidlc-test/frontend/tests`: App, Quiz, admin, certificates, rbac, roster, us7-acceptance.
- Expected: all suites pass. If `@vitest/coverage-v8` is not installed, run `npm test` and add the coverage package in Verify.

## Compile gate (before tests are trusted)
Run `python -m compileall app` and `npm run build` first; a green test run does not prove a clean build.

## If tests fail
Read the failing output, fix the code (never the assertion to hide a defect), and rerun.
