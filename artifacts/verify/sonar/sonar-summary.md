# SonarQube Summary — `ba-front-merge`

**Status: analysis succeeded. Verdict: PASS** (no BLOCKER or HIGH issues).

- Dashboard: https://sonarcloud.io/dashboard?id=thanuja-ai-dlc_aidlc-e2e-test-us-38174318&branch=master
- Analysis time: 2026-12-08T12:48:57+0000
- Branch scanned: `master` (SonarCloud Free plan analyses the main branch only)
- Lines of code: 4,503 · Coverage: 95.8% · Duplication: 0.0%
- Issues: 8, all MEDIUM, all in `frontend/src`
- Quality gate: none configured

| File | Line | Rule | Issue |
|---|---|---|---|
| `components/FeedbackForm.jsx` | 40 | S6852 | `radiogroup` role element must be focusable |
| `hooks/useOrders.js` | 22 | S9383 | Promise not awaited or caught |
| `hooks/useServices.js` | 22 | S9383 | Promise not awaited or caught |
| `pages/FeedbackPage.jsx` | 120 | S9383 | Promise not awaited or caught |
| `pages/NewOrderPage.jsx` | 133 | S6853 | Form label has no accessible text |
| `pages/RegisterPage.jsx` | 7 | S8786 | Regex with super-linear backtracking |
| `pages/UsersPage.jsx` | 14 | S8786 | Regex with super-linear backtracking |
| `pages/UsersPage.jsx` | 27 | S9383 | Promise not awaited or caught |

Report only: no code was changed for these findings.
