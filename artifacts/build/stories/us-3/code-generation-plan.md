# US-3: Add, Edit and Delete Expenses — code generation plan
**Goal**: Alex can add, edit, delete and categorize expenses with validation and a delete confirmation · **Already in place**: nothing yet (empty code tree; paths follow `design/app-architecture/code-map.md`)

## Steps
1. Backend foundation (shared, unlinked): `requirements.txt`, `.env.example`, config, database, `Expense`/`User` models, token-based `get_current_user` in `security.py`, app factory in `main.py`, `conftest.py`
2. Backend expenses: categories constant, schemas (amount > 0 with 2 decimals, fixed category, date), `expense_service` (create, get, update, delete, scoped to user), `/api/expenses` POST/GET/PUT/DELETE and `/api/categories`, API tests
3. Frontend foundation (shared, unlinked): Vite/Tailwind/Vitest config, entry, `App.jsx`, `api/client.js`, `ui.jsx`, `Layout.jsx`
4. Frontend expenses: `useExpenses` hook, `ExpenseForm` (field errors), `ExpenseTable` with edit and delete-confirmation dialog, hosted on `TransactionsPage.jsx`; component tests
5. `README.md` (`## Setup`, `## Run`, `## Test`) and `.gitignore`

## Tests
`backend/tests/test_expenses_api.py` → US3-AC1–AC4 (API side: add and list, rejects amount 0/negative/non-numeric, rejects bad category, edit to 15.00 updates record and totals) · `frontend/tests/expenseForm.test.jsx` → US3-AC2, US3-AC3 (form field errors), US3-AC5 (confirm removes, cancel keeps) · `frontend/tests/useExpenses.test.jsx` → US3-AC1, US3-AC4 · every test named with its `US3-ACk` tag

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/constants.py` | US-3: Add, Edit and Delete Expenses |
| `code/backend/app/routers/expenses.py` | US-3: Add, Edit and Delete Expenses |
| `code/backend/app/routers/categories.py` | US-3: Add, Edit and Delete Expenses |
| `code/backend/app/services/expense_service.py` | US-3: Add, Edit and Delete Expenses |
| `code/backend/tests/test_expenses_api.py` | US-3: Add, Edit and Delete Expenses |
| `code/frontend/src/hooks/useExpenses.js` | US-3: Add, Edit and Delete Expenses |
| `code/frontend/src/components/ExpenseForm.jsx` | US-3: Add, Edit and Delete Expenses |
| `code/frontend/src/components/ExpenseTable.jsx` | US-3: Add, Edit and Delete Expenses |
| `code/frontend/tests/expenseForm.test.jsx` | US-3: Add, Edit and Delete Expenses |
| `code/frontend/tests/useExpenses.test.jsx` | US-3: Add, Edit and Delete Expenses |

Shared foundation files (not linked, normal approval): `backend/requirements.txt`, `backend/.env.example`, `backend/app/{__init__,main,config,database,models,schemas,security}.py`, `backend/app/routers/__init__.py`, `backend/app/services/__init__.py`, `backend/tests/conftest.py`, `frontend/{package.json,index.html,vite.config.js,tailwind.config.js,postcss.config.js}`, `frontend/src/{main.jsx,index.css,App.jsx}`, `frontend/src/api/client.js`, `frontend/src/components/{ui,Layout}.jsx`, `frontend/src/pages/TransactionsPage.jsx`, `README.md`, `.gitignore`.

## Questions
- Expense routes need a logged-in user. Login belongs to US-1, so I'll add only the minimal shared `get_current_user` (JWT check) in `security.py` and the `User` model, and no register or login endpoints. Tests create their own tokens. Is that OK?
- The code map has no page for the expense form. I'll host it on `TransactionsPage.jsx` (add/edit form and table with edit and delete actions). US-4 later adds filters and sorting there. Is that OK?
