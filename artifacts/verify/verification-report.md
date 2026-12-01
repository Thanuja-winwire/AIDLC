# Verification Report: food-rescue-platform (Version 1)

**CI run:** 46593619882 (GitHub Actions, branch `aidlc/food-app`). Result: **succeeded**.

## Backend tests (pytest, SQLite in-memory)
- 20 tests, **20 passed, 0 failed, 0 errors, 0 skipped**.
- Covers auth, listing validation and browse filters, request quantity and duplicate rules, last-quantity race (SQLite), cancel returns quantity, approve pickup window, decline and notifications, withdraw, admin management, claim race, full delivery flow, release, cancel, self-pickup handover and expiry job idempotency.

## Frontend tests (vitest)
- 3 tests, **3 passed, 0 failed**. `npm run build` (type-check and build) succeeded.

## Coverage
- Backend (coverage.json): **90.1%** (1070 of 1188 statements).
- Backend files below 80%: `expiry_job/scheduler.py` 0.0%, `main.py` 70.0%, `admin/service.py` 72.3%, `listings/service.py` 75.0%.
- Frontend: no coverage run.
- SonarQube's 70.7% is a whole-project figure that includes unmeasured frontend code. It is not comparable to the backend figure.

## SonarQube (report-only)
- Verdict PASS, quality gate OK. 20 issues, all MEDIUM; 0 blocker or high. Estimated effort 115 min.
- 17 floating promises (S9383) in 8 frontend pages, 1 cleanup after `yield` (S9152, `backend/app/main.py:31`), 1 click handler on a non-native element (S6848, `ui.tsx:149`), 1 super-linear regex (S8786, `format.ts:17`).
- Earlier reports said 15 floating promises; the correct count is 17.
- Full detail: `verify/sonar/sonar-summary.md`. None were fixed, as this phase is report-only.

## NOT RUN (gaps)
- Boot against PostgreSQL, login through the Vite proxy, and the frontend-to-backend literal path check.
- Full donation flow against a real server.
- Row-lock concurrency (claim race and last-quantity race) on PostgreSQL. SQLite does not honour row locks, so locking is unverified.
- Performance baseline (k6/hey). The `perf.js` script was never created.
- Visual check of the UI. It has never been rendered.

## Source edits
None.
