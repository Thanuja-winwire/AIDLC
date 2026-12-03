# US-4: Browse transaction history — code generation plan
**Goal**: Alex can quickly find and review past expenses (newest first, filter by category/month) · **Already in place**: nothing yet (empty main); foundation files are created at the code-map paths as shared, unlinked files.

## Steps
1. Backend foundation (shared, unlinked): config, database, models (`User`, `Expense`), categories, schemas, security (cookie auth dependency), app factory, requirements, `.env.example`
2. Backend list logic: `list_expenses(user_id, category, month)` filtering, newest first (date desc, id desc); `GET /api/expenses` and `GET /api/categories`; backend tests incl. US4-AC1–2
3. Frontend foundation (shared, unlinked): package/vite/tailwind config, entry, App routes, API client (`listExpenses`, `listCategories`), format utils, `ui.jsx`, Layout
4. Frontend transactions: `TransactionsPage` (category + month filters, loading/empty states) and `ExpenseTable` (date, category, description, amount, edit/delete buttons that call handlers only — edit/delete behaviour itself is US-3); frontend tests incl. US4-AC3–4
5. README (`## Setup`, `## Run`, `## Test`) and `.gitignore`

## Tests
`backend/tests/test_expenses_api.py` → US4-AC1, US4-AC2 · `frontend/tests/ExpenseTable.test.jsx` → US4-AC1, US4-AC4 · `frontend/tests/TransactionsPage.test.jsx` → US4-AC2, US4-AC3 · `frontend/tests/format.test.js` → helpers (each test named with its tag)

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/services/expense_service.py` | US-4: Browse transaction history |
| `code/backend/app/routers/expenses.py` | US-4: Browse transaction history |
| `code/backend/app/routers/categories.py` | US-4: Browse transaction history |
| `code/backend/tests/test_expenses_api.py` | US-4: Browse transaction history |
| `code/frontend/src/pages/TransactionsPage.jsx` | US-4: Browse transaction history |
| `code/frontend/src/components/ExpenseTable.jsx` | US-4: Browse transaction history |
| `code/frontend/tests/ExpenseTable.test.jsx` | US-4: Browse transaction history |
| `code/frontend/tests/TransactionsPage.test.jsx` | US-4: Browse transaction history |

Shared/unlinked foundation files (not in map): backend `requirements.txt`, `.env.example`, `app/__init__.py`, `main.py`, `config.py`, `database.py`, `security.py`, `categories.py`, `models.py`, `schemas.py`, `services/__init__.py`, `routers/__init__.py`, `tests/conftest.py`; frontend `package.json`, `vite.config.js`, `index.html`, `tailwind.config.js`, `postcss.config.js`, `src/main.jsx`, `src/App.jsx`, `src/index.css`, `src/api/client.js`, `src/utils/format.js`, `src/components/Layout.jsx`, `src/components/ui.jsx`, `tests/format.test.js`; `README.md`, `.gitignore`.

## Questions
- `GET /api/expenses` needs a logged-in user (cookie, US-1). I'll add only the minimal `get_current_user` cookie dependency in `security.py` and a minimal `/api/auth/me` is NOT built here; US-1 owns login/register. Tests will authenticate by issuing a token directly. Is that OK?
- Edit/delete buttons are rendered per row and call handlers passed as props; the add/edit form and delete confirmation are US-2/US-3. OK?

## Map additions (files missed by the original map)
| File | Story |
|---|---|
| `code/frontend/src/api/transactions.js` | US-4: Browse transaction history |
| `code/frontend/src/utils/transactions.js` | US-4: Browse transaction history |

Reason: US-1's shared `client.js`, `format.js` and `ui.jsx` export different names than the plan assumed, so US-4 uses its own small modules for the list/categories calls and the formatting helpers (`formatCurrency`, `formatTransactionDate`, `monthOptions`). The `format.test.js` helper tests now cover `utils/transactions.js`.

## Progress
- [x] Step 1 Backend foundation
- [x] Step 2 Backend list logic and tests
- [x] Step 3 Frontend foundation
- [x] Step 4 Frontend transactions and tests
- [x] Step 5 README and .gitignore
