# US-5: Dashboard, Summaries and Charts — code generation plan
**Goal**: Alex sees spending patterns at a glance on a responsive dashboard. · **Already in place**: only `code/README.md` on the main. US-1 is not merged yet, so this story builds independently from the main and its own requirements, creating the foundation it needs at the code map's paths.

## Steps
1. **Backend foundation and summary API** — shared foundation (config, database, `Expense` model, schemas, security/`get_current_user`, constants, app entry point), then `summary_service` and the `/api/summary/*` router (total, monthly, by-category, trend).
2. **Frontend foundation and dashboard** — shared foundation (package manifest with vitest, Vite/Tailwind config, entry, routes, API client, auth state, layout, UI kit), then `useSummary`, totals cards, donut chart, 6-month trend chart, recent transactions (5 latest) and `DashboardPage`, each with designed empty, loading and error states.
3. **Tests and README** — tagged backend and frontend tests for AC1–AC5; README `## Setup`, `## Run`, `## Test`.

## Tests
`backend/tests/test_summary_api.py` → US5-AC1, US5-AC2, US5-AC3 (trend data), US5-AC4 (5 most recent), US5-AC5 (empty data) · `frontend/tests/dashboard.test.jsx` → US5-AC1–AC5 (rendered totals, month selector with per-category sum, donut and trend charts, 5 recent rows, empty/loading/error states) · each test named with its tag.

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/routers/summary.py` | US-5: Dashboard, Summaries and Charts |
| `code/backend/app/services/summary_service.py` | US-5: Dashboard, Summaries and Charts |
| `code/backend/tests/test_summary_api.py` | US-5: Dashboard, Summaries and Charts |
| `code/frontend/src/hooks/useSummary.js` | US-5: Dashboard, Summaries and Charts |
| `code/frontend/src/components/TotalsCards.jsx` | US-5: Dashboard, Summaries and Charts |
| `code/frontend/src/components/CategoryChart.jsx` | US-5: Dashboard, Summaries and Charts |
| `code/frontend/src/components/TrendChart.jsx` | US-5: Dashboard, Summaries and Charts |
| `code/frontend/src/components/RecentTransactions.jsx` | US-5: Dashboard, Summaries and Charts |
| `code/frontend/src/pages/DashboardPage.jsx` | US-5: Dashboard, Summaries and Charts |
| `code/frontend/tests/dashboard.test.jsx` | US-5: Dashboard, Summaries and Charts |

Shared foundation files (created once if absent, not linked to a story): `backend/requirements.txt`, `backend/.env.example`, `backend/app/{__init__,main,config,database,models,schemas,security,constants}.py`, `backend/app/routers/__init__.py`, `backend/app/services/__init__.py`, `backend/tests/conftest.py`, `frontend/{package.json,index.html,vite.config.js,tailwind.config.js,postcss.config.js}`, `frontend/src/{main.jsx,index.css,App.jsx}`, `frontend/src/api/client.js`, `frontend/src/context/AuthContext.jsx`, `frontend/src/components/{Layout,ui}.jsx`, `README.md`, `.gitignore`.

## Questions
- The "5 most recent transactions" widget reads `GET /api/expenses?sort_by=date&order=desc&page_size=5` (code map contract). That endpoint belongs to US-3, so this story will not build it; the widget is tested against a stubbed response, and the backend AC4 test checks the same data through the database. Is that acceptable? If you'd rather have a summary-owned endpoint (e.g. `/api/summary/recent`), say so and I'll add it to this plan.
