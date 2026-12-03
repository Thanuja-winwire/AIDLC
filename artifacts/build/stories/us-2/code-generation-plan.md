# US-2: Add an expense — code generation plan
**Goal**: A new expense is saved under the logged-in user and appears immediately in the list · **Already in place**: nothing yet (empty `code/`); foundation files are created here at the code-map paths as shared, unlinked files. Login/register screens and endpoints belong to US-1 and are not built here.

## Steps
1. **Backend foundation** — config, database, models (User, Expense), categories, security (`get_current_user` from the cookie), app factory, requirements, `.env.example`
2. **Backend add-expense API** — schemas, `expense_service.create_expense`, `POST /api/expenses` (plus `GET /api/expenses` so the new item can be listed), `GET /api/categories`; amount > 0, date required, category one of seven, saved under current user
3. **Backend tests** — `conftest.py` (temp DB, client, cookie helper) and `test_expenses_api.py`
4. **Frontend foundation** — Vite/React/Tailwind config, entry, routes, styles, API client, auth state, layout, shared UI kit
5. **Frontend add-expense slice** — `ExpenseForm` (inline validation messages), `ExpenseTable`, `TransactionsPage` (Add button + list refreshed after save), tests
6. **Docs** — README (`## Setup`, `## Run`, `## Test`), `.gitignore`

## Tests
`backend/tests/test_expenses_api.py` → US2-AC1, US2-AC2, US2-AC3, US2-AC4 (each test named `test_us2_acN_…`)
`frontend/tests/ExpenseForm.test.jsx` → US2-AC2, US2-AC3 (inline messages; names tagged `US2-ACn:`)
`frontend/tests/TransactionsPage.test.jsx` → US2-AC1 (new expense shown in list immediately)
`frontend/tests/client.test.js`, `frontend/tests/ExpenseTable.test.jsx`, `frontend/tests/format.test.js`, `frontend/tests/ui.test.jsx`, `frontend/tests/AuthContext.test.jsx`, `frontend/tests/App.test.jsx` → coverage of changed frontend files

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/schemas.py` | US-2: Add an expense |
| `code/backend/app/services/expense_service.py` | US-2: Add an expense |
| `code/backend/app/routers/expenses.py` | US-2: Add an expense |
| `code/backend/app/routers/categories.py` | US-2: Add an expense |
| `code/backend/tests/test_expenses_api.py` | US-2: Add an expense |
| `code/frontend/src/components/ExpenseForm.jsx` | US-2: Add an expense |
| `code/frontend/src/components/ExpenseTable.jsx` | US-2: Add an expense |
| `code/frontend/src/pages/TransactionsPage.jsx` | US-2: Add an expense |
| `code/frontend/tests/ExpenseForm.test.jsx` | US-2: Add an expense |
| `code/frontend/tests/ExpenseTable.test.jsx` | US-2: Add an expense |
| `code/frontend/tests/TransactionsPage.test.jsx` | US-2: Add an expense |

Shared foundation files (unlinked, normal approval): `backend/requirements.txt`, `backend/.env.example`, `backend/app/{__init__,main,config,database,security,categories,models}.py`, `backend/app/services/__init__.py`, `backend/app/routers/__init__.py`, `backend/tests/conftest.py`, `frontend/{package.json,vite.config.js,index.html,tailwind.config.js,postcss.config.js}`, `frontend/src/{main.jsx,App.jsx,index.css}`, `frontend/src/api/client.js`, `frontend/src/context/AuthContext.jsx`, `frontend/src/utils/format.js`, `frontend/src/components/{Layout,ui}.jsx`, `frontend/tests/{client.test.js,format.test.js,ui.test.jsx,AuthContext.test.jsx,App.test.jsx}`, `README.md`, `.gitignore`.

## Questions
- `backend/app/main.py` will register only the expenses and categories routers; US-1 adds the auth router (one line) when merged. Until then the frontend's `/login` route is a placeholder and `AuthContext` calls `GET /api/auth/me` (US-1's endpoint). Fine to proceed this way?
