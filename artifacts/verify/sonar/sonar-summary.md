# SonarQube Summary: food-rescue-platform (Version 1)

Report-only scan. No code was changed to fix findings.

## Result
- **AI-DLC verdict:** PASS (rule: FAIL only on BLOCKER/HIGH impact issues; there are none)
- **Quality gate:** OK (all 4 conditions OK: new reliability, security and maintainability ratings 1, security hotspots reviewed 100%)
- **Analysis:** SUCCESS, executed 2026-12-01T06:52:13+0000, branch `master`
- **Project:** thanuja-ai-dlc_aidlc-food-app-90c28669 (org thanuja-ai-dlc)
- **Dashboard:** https://sonarcloud.io/dashboard?id=thanuja-ai-dlc_aidlc-food-app-90c28669&branch=master
- **Lines of code:** 3440 | **Duplication:** 0.0% | **Coverage (Sonar, whole project):** 70.7%
- **Issues:** 20 total, 20 exported, all MEDIUM. Must-fix: 0. Total effort: 115 min.

Note: Sonar's 70.7% includes frontend code, where no coverage is measured. The backend-only figure from coverage.json is 90.1%.

## Issues by rule

| Rule | Description | Impact | Count | Effort |
|---|---|---|---:|---|
| typescript:S9383 | Promises should not be left unhandled | Reliability MEDIUM | 17 | 85 min |
| python:S9152 | Context manager generators should ensure cleanup runs | Reliability MEDIUM | 1 | 5 min |
| typescript:S6848 | Non-interactive DOM elements should not have an interactive handler | Reliability MEDIUM, Maintainability LOW | 1 | 5 min |
| typescript:S8786 | Regular expressions should not cause non-linear backtracking | Reliability MEDIUM | 1 | 20 min |

## All 20 issues

| # | File | Line | Rule | Impact | Effort | Message |
|---|---|---:|---|---|---|---|
| 1 | backend/app/main.py | 31 | python:S9152 | Reliability MEDIUM | 5min | Cleanup after this "yield" may be skipped on early exit. |
| 2 | frontend/src/components/ui/ui.tsx | 149 | typescript:S6848 | Reliability MEDIUM, Maintainability LOW | 5min | Avoid non-native interactive elements; add a role and keyboard/mouse/touch support or use native HTML. |
| 3 | frontend/src/lib/format.ts | 17 | typescript:S8786 | Reliability MEDIUM | 20min | Simplify this regular expression; super-linear performance due to backtracking. |
| 4 | frontend/src/pages/admin/Users.tsx | 25 | typescript:S9383 | Reliability MEDIUM | 5min | Promise must be awaited, caught, or marked with `void`. |
| 5 | frontend/src/pages/admin/Users.tsx | 26 | typescript:S9383 | Reliability MEDIUM | 5min | Same as above. |
| 6 | frontend/src/pages/donor/ListingForm.tsx | 64 | typescript:S9383 | Reliability MEDIUM | 5min | Same as above. |
| 7 | frontend/src/pages/donor/ListingRequests.tsx | 23 | typescript:S9383 | Reliability MEDIUM | 5min | Same as above. |
| 8 | frontend/src/pages/donor/ListingRequests.tsx | 24 | typescript:S9383 | Reliability MEDIUM | 5min | Same as above. |
| 9 | frontend/src/pages/donor/ListingRequests.tsx | 25 | typescript:S9383 | Reliability MEDIUM | 5min | Same as above. |
| 10 | frontend/src/pages/donor/MyListings.tsx | 18 | typescript:S9383 | Reliability MEDIUM | 5min | Same as above. |
| 11 | frontend/src/pages/ngo/ListingDetail.tsx | 26 | typescript:S9383 | Reliability MEDIUM | 5min | Same as above. |
| 12 | frontend/src/pages/ngo/ListingDetail.tsx | 27 | typescript:S9383 | Reliability MEDIUM | 5min | Same as above. |
| 13 | frontend/src/pages/ngo/ListingDetail.tsx | 32 | typescript:S9383 | Reliability MEDIUM | 5min | Same as above. |
| 14 | frontend/src/pages/ngo/MyRequests.tsx | 21 | typescript:S9383 | Reliability MEDIUM | 5min | Same as above. |
| 15 | frontend/src/pages/volunteer/MyDeliveries.tsx | 22 | typescript:S9383 | Reliability MEDIUM | 5min | Same as above. |
| 16 | frontend/src/pages/volunteer/MyDeliveries.tsx | 23 | typescript:S9383 | Reliability MEDIUM | 5min | Same as above. |
| 17 | frontend/src/pages/volunteer/MyDeliveries.tsx | 27 | typescript:S9383 | Reliability MEDIUM | 5min | Same as above. |
| 18 | frontend/src/pages/volunteer/TaskBoard.tsx | 21 | typescript:S9383 | Reliability MEDIUM | 5min | Same as above. |
| 19 | frontend/src/pages/volunteer/TaskBoard.tsx | 22 | typescript:S9383 | Reliability MEDIUM | 5min | Same as above. |
| 20 | frontend/src/pages/volunteer/TaskBoard.tsx | 26 | typescript:S9383 | Reliability MEDIUM | 5min | Same as above. |

## Rule details and suggested remediation (not applied)

- **S9383 (17 issues):** A promise-returning call is neither awaited, returned, caught nor marked `void`. A rejected promise (for example a failed mutation or refetch) escapes unhandled, so no error message is shown to the user. Fix: `await` it, add `.catch(...)`, or prefix `void` where the outcome is irrelevant. Likely pattern: mutation or `refetch` calls inside handlers. Files affected: Users, ListingForm, ListingRequests, MyListings, ListingDetail, MyRequests, MyDeliveries, TaskBoard.
- **S9152 (1 issue):** In `backend/app/main.py:31` code after `yield` in a context-manager generator (the app lifespan) is skipped if startup is interrupted. Fix: wrap the `yield` in `try/finally` so the scheduler shutdown always runs.
- **S6848 (1 issue):** `ui.tsx:149` puts a click handler on a non-interactive element. Fix: use a native `<button>`, or add `role="button"`, `tabIndex` and key handlers.
- **S8786 (1 issue):** `format.ts:17` has a regex with super-linear backtracking. Fix: anchor it, use negated character classes or bounded quantifiers.

## Remediation effort

| Group | Effort |
|---|---|
| S9383 x17 | 85 min |
| S8786 | 20 min |
| S9152 | 5 min |
| S6848 | 5 min |
| **Total** | **115 min** |
