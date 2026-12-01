# SonarQube Fix Log — round 1

**Scan**: 2026-12-01T10:12:57+0000 · **Scope**: all issues

| Issue | File | Line | Rule | Status | What changed / why not / options |
|---|---|---|---|---|---|
| SQ-5787cbef | `frontend/src/auth.jsx` | 19 | `javascript:S9383` | Fixed | Marked the promise chain with `void`. |
| SQ-d3a2ba70 | `frontend/src/pages/LoginPage.jsx` | 64 | `javascript:S9011` | Fixed | Added `type="submit"`. |
| SQ-b6ca51b8 | `frontend/src/pages/RegisterPage.jsx` | 46 | `javascript:S9011` | Fixed | Added `type="submit"`. |
| SQ-07af9473 | `frontend/src/pages/ViolationsPage.jsx` | 70 | `javascript:S9011` | Fixed | Added `type="submit"` to Issue; `type="button"` to the row action buttons. |
| SQ-95830283 | `frontend/src/pages/admin/AreasPage.jsx` | 24 | `javascript:S9383` | Fixed | Marked `run(...)` call with `void`. |
| SQ-7f447486 | `frontend/src/pages/admin/AreasPage.jsx` | 40 | `javascript:S9011` | Fixed | Added `type="submit"` to Add area; `type="button"` to row buttons. |
| SQ-7f447486-2 | `frontend/src/pages/admin/AreasPage.jsx` | 103 | `javascript:S9011` | Fixed | Added `type="submit"` to Add slot; `type="button"` to slot buttons. |
| SQ-9f02d2f7 | `frontend/src/pages/admin/TariffsPage.jsx` | 35 | `javascript:S9011` | Fixed | Added `type="submit"`. |
| SQ-6d31b463 | `frontend/src/pages/admin/UsersPage.jsx` | 46 | `javascript:S9011` | Fixed | Added `type="submit"`; `type="button"` on the toggle button. |
| SQ-060cf744 | `frontend/src/pages/attendant/GatePage.jsx` | 56 | `javascript:S9011` | Fixed | Added `type="submit"` to Record entry; `type="button"` to the other buttons. |
| SQ-0c37cdab | `frontend/src/pages/customer/ReservationsPage.jsx` | 81 | `javascript:S9011` | Fixed | Added `type="submit"` to Reserve; `type="button"` to Cancel. |
| SQ-46c5a147 | `frontend/src/pages/customer/VehiclesPage.jsx` | 34 | `javascript:S9011` | Fixed | Added `type="submit"`. |

## Test changes
None.
