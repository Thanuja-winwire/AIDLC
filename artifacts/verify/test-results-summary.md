# Test Results Summary — `ba-front-merge` (re-run after SonarQube fix round 1)

**Result: PASSED** — 251 tests, 251 passed, 0 failed, 0 skipped.

| Suite | Tests | Passed | Failed | Skipped | Run time |
|---|---|---|---|---|---|
| Backend (pytest) | 103 | 103 | 0 | 0 | 3.2 s |
| Frontend (vitest) | 148 | 148 | 0 | 0 | 15.2 s |

Read from `results/backend.xml` (run 2026-12-08T12:59Z) and `results/frontend.xml` (2026-12-08T13:00Z). The counts match the earlier run, so the 8 SonarQube fixes in the 7 frontend files did not break any test.

Notes:
- Frontend output has React Router future-flag warnings and some `act(...)` warnings (`AuthProvider` in `ManageOrderDetail.test.jsx`, `OrdersPage` in `Us9Shell.test.jsx`). None fails a test.
- Files in `results/` named `aidlc-*` and `aidlc-test-*` are stale, from the earlier two-folder run.
- Performance tests were not run.
