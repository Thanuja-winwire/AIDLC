# US-6: Spending charts — code generation plan

## Steps
- [x] 1. Backend chart data — `summary_service.py`, `routers/summary.py`, router registered in `main.py`
- [x] 2. Frontend data layer — `getMonthlyTotals` / `getCategoryTotals` in `api/client.js`, `formatCurrency` / `formatMonth` in `utils/format.js`
- [x] 3. Chart components — `CategoryPieChart.jsx`, `MonthlyBarChart.jsx`
- [x] 4. Refresh and wiring — refresh key on `DashboardPage.jsx`, `/` routed to it in `App.jsx`, `recharts` added to `package.json`
- [x] 5. Tests — `test_summary_api.py`, `Charts.test.jsx`, `format.test.js` (README unchanged: commands did not change)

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

Shared, unlinked foundation touched: `code/backend/app/main.py`, `code/frontend/src/api/client.js`, `code/frontend/src/App.jsx`, `code/frontend/package.json`.
