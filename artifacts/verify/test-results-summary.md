# Test Results Summary (Version 1)

CI run 46593619882 on `aidlc/food-app`: succeeded.

| Suite | Total | Passed | Failed | Notes |
|---|---:|---:|---:|---|
| Backend pytest (SQLite) | 20 | 20 | 0 | Row-lock behaviour not verified on SQLite |
| Frontend vitest | 3 | 3 | 0 | `npm run build` also succeeded |

Not run: PostgreSQL boot and proxy login, full donation flow, row-lock concurrency, performance baseline, visual UI check.

SonarQube: PASS, 20 MEDIUM issues (17 S9383, 1 S9152, 1 S6848, 1 S8786). See `sonar/sonar-summary.md`.
