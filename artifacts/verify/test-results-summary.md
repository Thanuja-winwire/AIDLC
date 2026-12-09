# Test Results Summary — Final Verification re-run (`lms-merged`)

Run: https://github.com/Thanuja-winwire/AIDLC/actions/runs/48274868099 — succeeded.

| Suite | Tests | Passed | Failed | Errors | Skipped |
|---|---|---|---|---|---|
| Backend (pytest) | 53 | 53 | 0 | 0 | 0 |
| Frontend (vitest) | 33 | 33 | 0 | 0 | 0 |

Same totals as the first run.

## Backend
Files: assessments, auth, core, enrollment, instructor, learning. Duration about 24 s.

## Frontend
Files: App, Quiz, admin, certificates, rbac, roster, us7-acceptance. Duration about 5 s.

## Warnings (not failures)
- React Router v7 future-flag warnings.
- jsdom "Not implemented: navigation" in the certificate download tests.
- `Button` given a ref inside `ConfirmDialog` (function components cannot be given refs).
- An `act(...)` warning for `AdminDashboard` in the RBAC test.

Machine-readable results: `test-results-backend.xml`, `test-results-frontend.xml`.
