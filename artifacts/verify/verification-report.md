# Final Verification Report — `ba-front-merge`

**Result: PASSED** — all 251 tests passed, 0 failed, 0 skipped. No code was changed, so there is no fix branch or pull request.

Pipeline run: https://github.com/Thanuja-winwire/AIDLC/actions/runs/48062336966

## Suites

| Suite | Tests | Passed | Failed | Skipped |
|---|---|---|---|---|
| Backend (pytest) | 103 | 103 | 0 | 0 |
| Frontend (vitest) | 148 | 148 | 0 | 0 |

The backend and frontend builds, compile checks and both test suites ran against the merged tree (`backend/` and `frontend/`) and exited clean.

## Coverage

| Area | Lines | Functions | Branches |
|---|---|---|---|
| Backend | 96.9% (1139 / 1175) | not reported | not reported |
| Frontend | 95.9% (2974 / 3100) | 87.8% | 89.9% |

### Gaps
- `frontend/src/main.jsx`, `postcss.config.js` and `tailwind.config.js` have 0% coverage (bootstrap and config files).
- `StatusHistory.jsx` is at 46%, `PaymentSummary.jsx` at 70%, and `ManageOrderNew.jsx` covers 7 of 15 functions.
- `backend/app/core/security.py` is at 77%: `create_token`, `decode_token` and parts of `verify_password` are never called.
- `config.py` (`secret_key`, `jwt_expire_minutes`), `database.init_db` and the `main.py` lifespan and health routes are not exercised.

## SonarQube

**Did not complete — not a code finding.** The organization `thanuja-ai-dlc` is at its line limit: 46,032 of 50,000 lines used, and this analysis adds 4,503. Free up capacity or raise the limit, then re-run. No SonarQube issues are reported.

## Not covered
- Performance tests were not run.
- The backend and frontend were not started together against each other; only the pytest and vitest suites ran.

## Source changes
None. No product code or tests were modified.

## Notes
- `artifacts/verify/results/` and `coverage/` still contain files from the earlier two-folder run (`aidlc-*`, `aidlc-test-*`). They are stale. The current run's files are `backend.xml`, `frontend.xml`, `coverage/backend` and `coverage/frontend`.
- Frontend tests print React Router future-flag warnings and some `act(...)` warnings. None of them fail a test.
