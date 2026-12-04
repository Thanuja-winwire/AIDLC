# US-4: Transaction History — code generation plan
**Goal**: Alex quickly finds any transaction by browsing, filtering and sorting his expenses · **Already in place**: the main has only the early backend skeleton (config, database, models, security, auth tests); US-1 is not merged and US-3 (expense create/edit/delete) is in parallel, so this story builds from the main and creates what it needs at the code-map paths.

## Steps
1. Backend list query: `GET /api/expenses` filters (`category`, `date_from`, `date_to`), sort (`sort_by` date|amount, `order` asc|desc, default date desc), paging (`page`, `page_size`, default 20) returning `{items, total, page, page_size}`; list logic in `expense_service.list_expenses`, route in `routers/expenses.py`, list response schemas in `schemas.py`, validation of bad filter values (422)
2. Backend tests for the list endpoint (tokens made directly, own temp DB via `conftest.py`)
3. Frontend foundation (shared, unlinked, only if missing): Vite/Tailwind/Vitest config, entry, `App.jsx`, `api/client.js`, `ui.jsx` (incl. `EmptyState`, `Spinner`, `ErrorBanner`), `Layout.jsx`
4. Frontend history: `useExpenses` list/query hook, `Filters.jsx` (category, date range, sort, clear filters), `ExpenseTable.jsx` read-only list rows, page controls and empty state with "Clear filters" on `TransactionsPage.jsx`; component tests
5. `README.md` with `## Setup`, `## Run`, `## Test` (only if not already present from another story)

## Tests
`backend/tests/test_transactions_api.py` → US4-AC1 (newest first, 20 per page, totals), US4-AC2 (Category=Food + date range), US4-AC3 (amount descending) · `frontend/tests/transactions.test.jsx` → US4-AC1 (page controls), US4-AC4 (empty state with clear-filters action that resets filters) · each test named with its `US4-ACk` tag

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/routers/expenses.py` | US-4: Transaction History |
| `code/backend/app/services/expense_service.py` | US-4: Transaction History |
| `code/backend/tests/test_transactions_api.py` | US-4: Transaction History |
| `code/frontend/src/hooks/useExpenses.js` | US-4: Transaction History |
| `code/frontend/src/components/Filters.jsx` | US-4: Transaction History |
| `code/frontend/src/components/ExpenseTable.jsx` | US-4: Transaction History |
| `code/frontend/src/pages/TransactionsPage.jsx` | US-4: Transaction History |
| `code/frontend/tests/transactions.test.jsx` | US-4: Transaction History |

Shared foundation (not linked, normal approval): `backend/requirements.txt`, `backend/app/{schemas,constants}.py` (list query/response models, category list), `backend/tests/conftest.py`, `frontend/{package.json,index.html,vite.config.js,tailwind.config.js,postcss.config.js}`, `frontend/src/{main.jsx,index.css,App.jsx}`, `frontend/src/api/client.js`, `frontend/src/components/{ui,Layout}.jsx`, `README.md`, `.gitignore`. Each is created only if it doesn't exist yet.

## Questions
- `routers/expenses.py`, `expense_service.py`, `useExpenses.js`, `ExpenseTable.jsx` and `TransactionsPage.jsx` are also touched by US-3 (add/edit/delete). I'll write only the list/filter/sort/paging parts; the pull request merge combines the two. Is that OK?
- Expense routes need a logged-in user, and login belongs to US-1. I'll rely on the shared `get_current_user` in `security.py` and make test tokens directly. Is that OK?
