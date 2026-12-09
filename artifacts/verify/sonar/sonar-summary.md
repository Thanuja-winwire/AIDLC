# SonarQube Summary (report only)

- Analysis: SUCCESS, executed at 2026-12-09T09:52:41+0000 (re-run after fix mode) — project `thanuja-ai-dlc_aidlc-new-test-1-07b7c23d`, dashboard: https://sonarcloud.io/dashboard?id=thanuja-ai-dlc_aidlc-new-test-1-07b7c23d&branch=master
- Verdict: **PASS** (rule: fail only on BLOCKER/HIGH issues) — 0 must-fix issues.
- Quality gate: **OK**.
- Metrics: coverage 89.1%, duplicated lines 0.0%, 2,229 lines of code.

| # | File | Line | Rule | Severity | Message |
|---|---|---|---|---|---|
| 1 | `frontend/src/pages/admin/AdminCourses.jsx` | 91 | javascript:S9383 | MEDIUM (reliability) | Promise is not awaited, caught, or marked with `void` |

## Before / after the SonarQube fix round
| | Before (09:43:35) | After (09:52:41) |
|---|---|---|
| Total issues | 1 | 1 |
| Must-fix | 0 | 0 |
| Verdict | PASS | PASS |

The fix for `AdminCourses.jsx:91` (a `void` in front of the `run(...)` call) was approved and committed to the project branch. The issue is **still reported**, at the same line. Likely cause: the pipeline checks out and scans `lms-merged`, which does not contain the fix, and Sonar scanned branch `master`. I did not confirm this by reading the scanned file. The fix reaches the scan only after it is merged into `lms-merged`.

No code was changed in this re-run.

## SonarQube fix results

Round 1 of AI-DLC's SonarQube fixes, checked by the scan of 2026-12-09T09:52:41+0000. Written by AI-DLC from the scans before and after the fixes.

| Result | Issues |
|---|---|
| Fixed | 0 |
| Still open | 1 |
| New since the fixes | 0 |

### Still open

| File | Line | Severity | Rule | Message | Next |
|---|---|---|---|---|---|
| `frontend/src/pages/admin/AdminCourses.jsx` | 91 | MEDIUM | `javascript:S9383` | Promises must be awaited, end with a call to .catch, end with a call to .then with a rejection handler or be explicitly marked as ignored with the `void` operator. | can be tried again |
