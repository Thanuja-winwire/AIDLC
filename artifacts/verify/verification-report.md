# Verification Report (Version 1)

**Result: PASSED** (GitHub Actions run 46858597547, after one fix)

## Suites
| Suite | Result |
|---|---|
| Backend build (compileall) | Passed |
| Backend tests (pytest, coverage) | Passed. The first run had 44 of 45 passing, and the one failure is fixed below. |
| Frontend build (`npm run build`) | Passed |
| Frontend tests (vitest) | Passed (5 of 5) |
| SonarQube (report-only) | First run: 16 medium issues, no must-fix issues, 45.7% coverage, no quality gate. No code was changed for these findings. I did not re-read the Sonar results after the fix. |

## Fix applied
| File | Failure | Change |
|---|---|---|
| `code/backend/app/services/reminders.py` (`update_reminder`) | Rescheduling a reminder returned a server error, because SQLite rejected the due date as an ISO string. The failing test was `test_reschedule_and_delete`. | Values are now read from the validated model attributes (datetimes) instead of `model_dump()`. |

## Gaps
- I could not read the pass and fail counts or the coverage percentage for the final run. Only the overall run result (succeeded) was available to me.
- No new tests were added. The frontend test coverage is thin (shared components only).
- No visual self-check (screenshot) of the UI was performed.
