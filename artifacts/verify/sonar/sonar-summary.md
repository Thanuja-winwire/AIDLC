# SonarQube Summary (report only)

- Analysis: SUCCESS, executed at 2026-12-09T09:43:35+0000 — project `thanuja-ai-dlc_aidlc-new-test-1-07b7c23d`, dashboard: https://sonarcloud.io/dashboard?id=thanuja-ai-dlc_aidlc-new-test-1-07b7c23d&branch=master
- Verdict: **PASS** (rule: fail only on BLOCKER/HIGH issues) — 0 must-fix issues.
- Metrics: coverage 89.1%, duplicated lines 0.0%, 2,229 lines of code. Quality gate: none configured.

| # | File | Line | Rule | Severity | Message |
|---|---|---|---|---|---|
| 1 | `frontend/src/pages/admin/AdminCourses.jsx` | 91 | javascript:S9383 | MEDIUM (reliability) | Promise is not awaited, caught, or marked with `void` |

Not fixed, per this release's report-only rule. Note: Sonar scanned branch `master`, as reported by the export script.
