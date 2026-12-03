# Component Methods

Signatures only; detailed rules are in Functional Design.

## Backend

### Security (`app/security.py`)
- `hash_password(plain: str) -> str`
- `verify_password(plain: str, hashed: str) -> bool`
- `create_access_token(user_id: int) -> str` — JWT with expiry
- `decode_access_token(token: str) -> int | None` — returns user id or None
- `get_current_user(request, db) -> User` — FastAPI dependency; reads the `access_token` cookie, raises 401

### AuthService (`app/services/auth_service.py`)
- `register(db, email: str, password: str) -> User` — 409 if email exists
- `authenticate(db, email: str, password: str) -> User` — 401 on bad credentials

### ExpenseService (`app/services/expense_service.py`)
- `create_expense(db, user_id, data: ExpenseCreate) -> Expense`
- `list_expenses(db, user_id, category: str | None, month: str | None) -> list[Expense]` — newest first
- `get_owned_expense(db, user_id, expense_id) -> Expense` — 404 if missing or not owned
- `update_expense(db, user_id, expense_id, data: ExpenseUpdate) -> Expense`
- `delete_expense(db, user_id, expense_id) -> None`

### SummaryService (`app/services/summary_service.py`)
- `get_overview(db, user_id) -> OverviewOut` — all-time total, current month total, 5 most recent
- `monthly_totals(db, user_id) -> list[MonthlyTotal]` — grouped by `YYYY-MM`, ascending
- `category_totals(db, user_id, month: str | None) -> list[CategoryTotal]`

### Routers
- `auth.py`: `register`, `login`, `logout`, `me`
- `expenses.py`: `create`, `list`, `update`, `delete`
- `summary.py`: `overview`, `monthly`, `by_category`
- `categories.py`: `list_categories`

## Frontend

- API client (`src/api/client.js`): `request(path, options)`; `auth.register/login/logout/me`; `expenses.list/create/update/remove`; `summary.overview/monthly/byCategory`; `categories.list`
- `AuthContext`: `{ user, loading, login(email, password), register(email, password), logout() }`
- `ExpenseForm` props: `{ expense?, categories, onSubmit(values), onCancel }`
- `ExpenseTable` props: `{ expenses, onEdit(expense), onDelete(expense) }`
- `ConfirmDialog` props: `{ open, title, message, onConfirm, onCancel }`
- `CategoryPieChart` props: `{ data: [{category, total}] }`; `MonthlyBarChart` props: `{ data: [{month, total}] }`
- Utilities: `formatCurrency(amount)`, `formatMonth("YYYY-MM")`
