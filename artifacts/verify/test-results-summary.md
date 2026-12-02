# Test Results Summary (Version 1)

Run: GitHub Actions 46824756863, result: succeeded.

| Suite | Tests | Passed | Failed |
|---|---|---|---|
| Backend (pytest) | 45 | 45 | 0 |
| Frontend (vitest) | 10 | 10 | 0 |

Earlier run 46824147854: 44 of 45 backend tests passed. The failure was `test_fee_rounds_up_per_hour_with_minimum`, a test timing boundary, fixed in the test file. See `verification-report.md`.

Not run: integration scenarios, end-to-end tests, performance tests.
