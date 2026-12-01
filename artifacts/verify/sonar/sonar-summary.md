# SonarQube Summary — Version 1

**Status: scan completed (re-run).** Verdict: **PASS** (no BLOCKER/HIGH issues). Report-only; no code was changed.

- Scope: frontend JavaScript only (2,483 lines). The Java backend is not supported by the scanner and was not scanned.
- Quality gate: none configured on the project.
- Coverage (Sonar, frontend): 6.1%. Duplication: 0.0%.
- Dashboard: https://sonarcloud.io/dashboard?id=thanuja-ai-dlc_aidlc-warranty-service-management-5d25e7df&branch=master

## Findings: 4 issues, all MEDIUM, none must-fix

| File | Line | Rule | Issue |
|---|---|---|---|
| src/components/AppShell.jsx | 95 | javascript:S6848 | Non-native interactive element (click handler on a non-interactive element) |
| src/components/ui.jsx | 183 | javascript:S6848 | Non-native interactive element (click handler on a non-interactive element) |
| src/pages/RegisterPage.jsx | 22 | javascript:S8786 | Regex with super-linear backtracking |
| src/pages/UserManagementPage.jsx | 25 | javascript:S8786 | Regex with super-linear backtracking |

Not fixed here, as Verify is report-only for SonarQube. These are candidates for a later change.
