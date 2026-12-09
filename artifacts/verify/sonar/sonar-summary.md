# SonarQube Summary — `ba-front-merge`

**Status: analysis succeeded. Verdict: PASS** (no BLOCKER or HIGH issues).

- Dashboard: https://sonarcloud.io/dashboard?id=thanuja-ai-dlc_aidlc-e2e-test-us-38174318&branch=master
- Analysis time: 2026-12-08T13:00:59+0000
- Branch scanned: `master` (SonarCloud Free plan analyses the main branch only)
- Lines of code: 4,503 · Coverage: 95.8% · Duplication: 0.0%
- Quality gate: none configured

## Re-run after the SonarQube fix round (round 1)

The 8 fixes were applied on the project branch and the pipeline was re-run. SonarQube reported the same 8 MEDIUM issues, with the same keys and line numbers.

**The fixes are neither confirmed nor disproved.** The Free plan only analyses `master`, so the scan most likely never saw the fixed code. To confirm them, SonarQube must scan the branch that holds the fixes (a paid plan with branch analysis, or merging the fixes into `master`).

| File | Line | Rule | Issue | Fix applied (unverified) |
|---|---|---|---|---|
| `components/FeedbackForm.jsx` | 40 | S6852 | `radiogroup` must be focusable | `tabIndex={-1}` |
| `hooks/useOrders.js` | 22 | S9383 | Promise not awaited or caught | `void` |
| `hooks/useServices.js` | 22 | S9383 | Promise not awaited or caught | `void` |
| `pages/FeedbackPage.jsx` | 120 | S9383 | Promise not awaited or caught | `void` |
| `pages/NewOrderPage.jsx` | 133 | S6853 | Form label has no accessible text | explicit `htmlFor` label |
| `pages/RegisterPage.jsx` | 7 | S8786 | Regex backtracking | domain part `[^\s@.]+` |
| `pages/UsersPage.jsx` | 14 | S8786 | Regex backtracking | domain part `[^\s@.]+` |
| `pages/UsersPage.jsx` | 27 | S9383 | Promise not awaited or caught | `void` |

Note: the regex change now rejects emails with more than one dot in the domain (for example `a@b.co.uk`).

## SonarQube fix results

Round 1 of AI-DLC's SonarQube fixes, checked by the scan of 2026-12-08T13:00:59+0000. Written by AI-DLC from the scans before and after the fixes.

| Result | Issues |
|---|---|
| Fixed | 0 |
| Still open | 8 |
| New since the fixes | 0 |

### Still open

| File | Line | Severity | Rule | Message | Next |
|---|---|---|---|---|---|
| `frontend/src/components/FeedbackForm.jsx` | 40 | MEDIUM | `javascript:S6852` | Elements with the 'radiogroup' interactive role must be focusable. | can be tried again |
| `frontend/src/hooks/useOrders.js` | 22 | MEDIUM | `javascript:S9383` | Promises must be awaited, end with a call to .catch, end with a call to .then with a rejection handler or be explicitly marked as ignored with the `void` operator. | can be tried again |
| `frontend/src/hooks/useServices.js` | 22 | MEDIUM | `javascript:S9383` | Promises must be awaited, end with a call to .catch, end with a call to .then with a rejection handler or be explicitly marked as ignored with the `void` operator. | can be tried again |
| `frontend/src/pages/FeedbackPage.jsx` | 120 | MEDIUM | `javascript:S9383` | Promises must be awaited, end with a call to .catch, end with a call to .then with a rejection handler or be explicitly marked as ignored with the `void` operator. | can be tried again |
| `frontend/src/pages/NewOrderPage.jsx` | 133 | MEDIUM | `javascript:S6853` | A form label must have accessible text. | can be tried again |
| `frontend/src/pages/RegisterPage.jsx` | 7 | MEDIUM | `javascript:S8786` | Simplify this regular expression to reduce its runtime, as it has super-linear performance due to backtracking. | can be tried again |
| `frontend/src/pages/UsersPage.jsx` | 14 | MEDIUM | `javascript:S8786` | Simplify this regular expression to reduce its runtime, as it has super-linear performance due to backtracking. | can be tried again |
| `frontend/src/pages/UsersPage.jsx` | 27 | MEDIUM | `javascript:S9383` | Promises must be awaited, end with a call to .catch, end with a call to .then with a rejection handler or be explicitly marked as ignored with the `void` operator. | can be tried again |
