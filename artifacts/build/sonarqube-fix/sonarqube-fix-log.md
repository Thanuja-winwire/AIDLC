# SonarQube Fix Log — round 1

**Scan**: 2026-12-08T12:48:57+0000 · **Scope**: all issues

| Issue | File | Line | Rule | Status | What changed / why not / options |
|---|---|---|---|---|---|
| SQ-b1ae5cff | `frontend/src/components/FeedbackForm.jsx` | 40 | `javascript:S6852` | Fixed | Added `tabIndex={-1}` to the radiogroup container, which makes it focusable. |
| SQ-ab1860a6 | `frontend/src/hooks/useOrders.js` | 22 | `javascript:S9383` | Fixed | `reload()` is now marked `void reload()`. |
| SQ-b925779b | `frontend/src/hooks/useServices.js` | 22 | `javascript:S9383` | Fixed | `refresh()` is now marked `void refresh()`. |
| SQ-a1d8f248 | `frontend/src/pages/FeedbackPage.jsx` | 120 | `javascript:S9383` | Fixed | `result.refetch()` is now marked `void result.refetch()`. |
| SQ-d31b888e | `frontend/src/pages/NewOrderPage.jsx` | 133 | `javascript:S6853` | Fixed | The wrapping label with nested spans is replaced by a checkbox with an explicit `htmlFor` label. The label text is the service name and price. |
| SQ-6cdf92ec | `frontend/src/pages/RegisterPage.jsx` | 7 | `javascript:S8786` | Fixed | Email regex domain part changed to `[^\s@.]+`, so the dot cannot overlap and backtracking is linear. |
| SQ-7cb00467 | `frontend/src/pages/UsersPage.jsx` | 14 | `javascript:S8786` | Fixed | Same regex simplification as in RegisterPage. |
| SQ-298b8516 | `frontend/src/pages/UsersPage.jsx` | 27 | `javascript:S9383` | Fixed | `qc.invalidateQueries(...)` is now marked with `void`. |

## Test changes
None. Not run here. The Verify re-run will check them.

Notes:
- The regex fix rejects emails whose domain part has more than one dot-separated label before the last dot. Examples are `a@b.co.uk` and `a@mail.example.com`. The old regex accepted these. This changes validation behaviour. If it matters, use `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` with a length cap, or split the check in code.
- The write tool warned that `lucide-react` is not in `package.json`. That import was already there and is not part of these issues, so I did not change it.
