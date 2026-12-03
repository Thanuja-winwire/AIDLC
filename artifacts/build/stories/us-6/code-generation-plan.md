# US-6: Spending charts — code generation plan
**Goal**: Alex sees the distribution (pie by category) and the trend (bar per month) of spending, updating as expenses change · **Already in place**: auth, expense model/CRUD, API client, app shell, UI primitives on the main. US-3 and US-4 are not merged yet, so this story builds from the main and its own requirements and creates what it needs; the pull request merge brings overlapping files together.

## Steps
1. Backend chart data — aggregation in `summary_service.py` (`by-category` with optional `month`, `monthly` ascending, per-user), `routers/summary.py`, register the router in `main.py`
2. Frontend data layer — `getMonthlyTotals` / `getCategoryTotals` in `api/client.js`, `formatCurrency` / `formatMonth` in `utils/format.js`
3. Chart components — `CategoryPieChart.jsx` (legend, tooltips, empty state, loading/error) and `MonthlyBarChart.jsx` (per-month totals, empty state), responsive via Recharts
4. Refresh and wiring — charts reload after expenses change (a refresh key passed in by the page), mounted on `DashboardPage.jsx`
5. Tests and README — backend and frontend tagged tests; README Test/Run sections kept accurate

## Tests
`backend/tests/test_summary_api.py` → US6-AC1 (by-category shares), US6-AC2 (monthly totals), US6-AC3 (data changes after add/edit/delete), US6-AC4 (empty lists for a new user)
`frontend/tests/Charts.test.jsx` → US6-AC1 (legend/tooltip content), US6-AC2 (bars per month), US6-AC3 (refetch when refresh key changes), US6-AC4 (empty state shown)
`frontend/tests/format.test.js` → helpers
(each test named with its tag, e.g. `test_us6_ac1_…`, `it("US6-AC1: …")`)

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/services/summary_service.py` | US-5: Dashboard totals and monthly summary, US-6: Spending charts |
| `code/backend/app/routers/summary.py` | US-5: Dashboard totals and monthly summary, US-6: Spending charts |
| `code/backend/tests/test_summary_api.py` | US-5: Dashboard totals and monthly summary, US-6: Spending charts |
| `code/frontend/src/components/CategoryPieChart.jsx` | US-6: Spending charts |
| `code/frontend/src/components/MonthlyBarChart.jsx` | US-6: Spending charts |
| `code/frontend/src/pages/DashboardPage.jsx` | US-5: Dashboard totals and monthly summary, US-6: Spending charts |
| `code/frontend/src/utils/format.js` | US-5: Dashboard totals and monthly summary, US-6: Spending charts |
| `code/frontend/tests/Charts.test.jsx` | US-6: Spending charts |
| `code/frontend/tests/format.test.js` | US-5: Dashboard totals and monthly summary, US-6: Spending charts |

Shared, unlinked foundation touched (not in the map): `backend/app/main.py` (register summary router), `frontend/src/api/client.js` (two endpoint functions), `frontend/src/App.jsx` (route `/` to DashboardPage), `frontend/package.json` (ensure `recharts` is declared), `README.md` (only if commands change).

## Questions
1. `App.jsx`, `main.py` and `client.js` already exist on the main and the dashboard (US-5) is not part of this story. To make charts reachable I'd make one small change in each: register the summary router, add two API functions, and point `/` at `DashboardPage` (replacing the "Signed in" placeholder). On `DashboardPage` I'd add only the two charts section, leaving KPI cards to US-5. Please confirm — otherwise tell me where the charts should be shown.
