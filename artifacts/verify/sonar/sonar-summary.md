# SonarQube Summary (report only)

## Overview

- Project: `thanuja-ai-dlc_aidlc-parking-space-management-0f406156` (SonarCloud, branch `master`)
- Dashboard: https://sonarcloud.io/dashboard?id=thanuja-ai-dlc_aidlc-parking-space-management-0f406156&branch=master
- Analysis: SUCCESS (executed 2026-12-01T10:12:57+0000)
- Quality gate: OK (all 5 conditions OK: reliability, security and maintainability ratings, duplication, hotspots reviewed)
- Must-fix issues (BLOCKER/HIGH): 0. Verdict: PASS
- Total issues: 12, all MEDIUM impact, all RELIABILITY
- Lines of code: 2919. Duplication: 0.0%. Coverage: 70.8%

## Issues by rule

| Rule | Description | Count | Effort each |
|---|---|---|---|
| javascript:S9011 | `<button>` without an explicit `type` attribute. It defaults to `submit` and can submit an enclosing form unintentionally. | 10 | 2 min |
| javascript:S9383 | Promise not awaited, returned, caught or marked with `void`. A rejection goes unhandled. | 2 | 5 min |

## All 12 issues

| # | File | Line | Rule | Severity | Message | Must fix |
|---|---|---|---|---|---|---|
| 1 | frontend/src/auth.jsx | 19 | S9383 | MEDIUM | Promise must be awaited, caught, given a rejection handler, or marked with `void` | No |
| 2 | frontend/src/pages/LoginPage.jsx | 64 | S9011 | MEDIUM | Add an explicit "type" attribute to this button | No |
| 3 | frontend/src/pages/RegisterPage.jsx | 46 | S9011 | MEDIUM | Add an explicit "type" attribute to this button | No |
| 4 | frontend/src/pages/ViolationsPage.jsx | 70 | S9011 | MEDIUM | Add an explicit "type" attribute to this button | No |
| 5 | frontend/src/pages/admin/AreasPage.jsx | 24 | S9383 | MEDIUM | Promise must be awaited, caught, or marked with `void` | No |
| 6 | frontend/src/pages/admin/AreasPage.jsx | 40 | S9011 | MEDIUM | Add an explicit "type" attribute to this button | No |
| 7 | frontend/src/pages/admin/AreasPage.jsx | 103 | S9011 | MEDIUM | Add an explicit "type" attribute to this button | No |
| 8 | frontend/src/pages/admin/TariffsPage.jsx | 35 | S9011 | MEDIUM | Add an explicit "type" attribute to this button | No |
| 9 | frontend/src/pages/admin/UsersPage.jsx | 46 | S9011 | MEDIUM | Add an explicit "type" attribute to this button | No |
| 10 | frontend/src/pages/attendant/GatePage.jsx | 56 | S9011 | MEDIUM | Add an explicit "type" attribute to this button | No |
| 11 | frontend/src/pages/customer/ReservationsPage.jsx | 81 | S9011 | MEDIUM | Add an explicit "type" attribute to this button | No |
| 12 | frontend/src/pages/customer/VehiclesPage.jsx | 34 | S9011 | MEDIUM | Add an explicit "type" attribute to this button | No |

## Issues by file

| File | Issues |
|---|---|
| frontend/src/auth.jsx | 1 (line 19) |
| frontend/src/pages/LoginPage.jsx | 1 (line 64) |
| frontend/src/pages/RegisterPage.jsx | 1 (line 46) |
| frontend/src/pages/ViolationsPage.jsx | 1 (line 70) |
| frontend/src/pages/admin/AreasPage.jsx | 3 (lines 24, 40, 103) |
| frontend/src/pages/admin/TariffsPage.jsx | 1 (line 35) |
| frontend/src/pages/admin/UsersPage.jsx | 1 (line 46) |
| frontend/src/pages/attendant/GatePage.jsx | 1 (line 56) |
| frontend/src/pages/customer/ReservationsPage.jsx | 1 (line 81) |
| frontend/src/pages/customer/VehiclesPage.jsx | 1 (line 34) |

## Suggested fixes (not applied)

- S9011: add `type="submit"` or `type="button"` to each listed button.
- S9383: `await` the promise, add `.catch(...)`, or prefix with `void` if the result is intentionally ignored.

No code was changed to address these findings. Full detail is in `sonar-issues.json`.
