# US-5: Dashboard totals and monthly summary — code generation plan
**Goal**: One clean dashboard screen showing all-time total, this month's total, a per-month summary and recent transactions · **Already in place**: US-1 foundation on the main (FastAPI app factory, auth router and cookie session, React shell with login/register, `api/client.js`, `ui.jsx`, `Layout.jsx`)

## Steps
1. **Backend data and summary API** — add the `Expense` model (code-map columns), summary schemas, `summary_service.py` (all-time total, current-month total, monthly totals ascending, 5 most recent), `routers/summary.py` serving `GET /api/summary` and `GET /api/summary/monthly`, register the router in `main.py`, with `test_summary_api.py`.
2. **Frontend dashboard** — `format.js` (`formatCurrency`, `formatMonth`), summary calls in `client.js`, `SummaryCards.jsx`, `DashboardPage.jsx` (cards, monthly summary list, recent transactions with a "View all" link to `/transactions`, loading/error states, friendly empty state prompting the first expense), route `/` in `App.jsx`, with tests.
3. **Docs** — update `README.md` Setup / Run / Test sections.

## Tests
`backend/tests/test_summary_api.py` → US5-AC1, US5-AC2, US5-AC3 (API side), US5-AC4 (empty summary) · `frontend/tests/format.test.js` → US5-AC1 (currency formatting) · `frontend/tests/dashboard.test.jsx` → US5-AC1–AC4 (rendered dashboard, history link, empty state). Each test is named with its tag.

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/services/summary_service.py` | US-5: Dashboard totals and monthly summary |
| `code/backend/app/routers/summary.py` | US-5: Dashboard totals and monthly summary |
| `code/backend/tests/test_summary_api.py` | US-5: Dashboard totals and monthly summary |
| `code/frontend/src/utils/format.js` | US-5: Dashboard totals and monthly summary |
| `code/frontend/src/components/SummaryCards.jsx` | US-5: Dashboard totals and monthly summary |
| `code/frontend/src/pages/DashboardPage.jsx` | US-5: Dashboard totals and monthly summary |
| `code/frontend/tests/format.test.js` | US-5: Dashboard totals and monthly summary |
| `code/frontend/tests/dashboard.test.jsx` | US-5: Dashboard totals and monthly summary |

Shared files left unlinked (normal approval): `backend/app/models.py` (adds `Expense`), `backend/app/schemas.py` (summary schemas; created if missing), `backend/app/main.py` (registers the summary router), `frontend/src/api/client.js` (summary calls), `frontend/src/App.jsx` (dashboard route), `README.md`.

## Questions
- `models.py`, `main.py`, `client.js` and `App.jsx` already exist from US-1: I'll make only the one change named above in each (add `Expense`; include the summary router; add `api.summary` / `api.monthly`; replace the `/` placeholder with `DashboardPage`). Please confirm.
- US-2 and US-4 are not merged yet: this story creates the `Expense` model and builds from the main and its own requirements; the pull request merge brings overlapping files together. The monthly bar chart is US-6's, so the monthly summary here is a simple list.
