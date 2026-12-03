# US-3: Edit and delete an expense — code generation plan
**Goal**: Alex can fix or remove an expense and every total, summary and chart reflects it · **Already in place**: nothing yet (the main has no code), so foundation files are created at the code map's paths if missing

## Steps
1. [x] **Backend foundation (shared, unlinked, only if missing)** — `requirements.txt`, `.env.example`, `config`, `database`, `models` (User, Expense), `security` (cookie auth), `categories`, `main.py`, `conftest.py`, `__init__` files
2. [ ] **Backend edit/delete** — `PUT /api/expenses/{id}` and `DELETE /api/expenses/{id}`; same validation as adding (shared expense schema); lookup filtered by the signed-in user so another user's expense returns 404; amount stored as `amount_cents`; the existing summary queries read the same table, so totals update with no extra code. Tests for edit, delete, validation, ownership and totals
3. [ ] **Frontend foundation (shared, unlinked, only if missing)** — `package.json` (vitest, jsdom, Testing Library), vite/tailwind/postcss config, `index.html`, `main.jsx`, `App.jsx`, `index.css`, `api/client.js` (add `updateExpense`, `deleteExpense`), `ui.jsx`, `format.js`
4. [ ] **Frontend edit/delete** — `ExpenseForm` (edit mode, pre-filled, same checks as add), `ConfirmDialog` (delete asks first; Cancel keeps the expense), edit/delete buttons in `ExpenseTable`, with tests; `README.md` Setup/Run/Test kept complete

## Tests
`backend/tests/test_expenses_api.py` → US3-AC1, US3-AC3, US3-AC4 · `frontend/tests/ConfirmDialog.test.jsx` → US3-AC2 · `frontend/tests/ExpenseForm.test.jsx` → US3-AC1 (each test named with its tag)

## File to User Story Map
| File | Story |
|---|---|
| `backend/app/schemas.py` | US-3: Edit and delete an expense |
| `backend/app/services/expense_service.py` | US-3: Edit and delete an expense |
| `backend/app/routers/expenses.py` | US-3: Edit and delete an expense |
| `backend/tests/test_expenses_api.py` | US-3: Edit and delete an expense |
| `frontend/src/components/ExpenseForm.jsx` | US-3: Edit and delete an expense |
| `frontend/src/components/ExpenseTable.jsx` | US-3: Edit and delete an expense |
| `frontend/src/components/ConfirmDialog.jsx` | US-3: Edit and delete an expense |
| `frontend/tests/ConfirmDialog.test.jsx` | US-3: Edit and delete an expense |
| `frontend/tests/ExpenseForm.test.jsx` | US-3: Edit and delete an expense |

## Questions
- `ExpenseForm`, `ExpenseTable`, `schemas.py`, `expense_service.py`, `routers/expenses.py` and `test_expenses_api.py` are also touched by US-2 and US-4 (add and list). I create only the edit/delete parts plus the minimum shell each file needs, at the code map's paths; AI-DLC merges the versions. The transaction page itself (`TransactionsPage.jsx`, which hosts the table) belongs to US-4 and is not built here — OK?
