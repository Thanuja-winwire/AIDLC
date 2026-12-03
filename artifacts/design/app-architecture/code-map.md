# Code Map

Code root is `code/`. Every story builds into exactly this layout.

## Files
```
backend/requirements.txt              # fastapi, uvicorn, sqlalchemy, bcrypt, pyjwt, pydantic[email], pytest, httpx
backend/.env.example                  # SECRET_KEY, TOKEN_EXPIRE_MINUTES, FRONTEND_ORIGIN, DATABASE_URL
backend/app/__init__.py
backend/app/main.py                   # FastAPI app factory, CORS (credentials), registers routers, creates tables
backend/app/config.py                 # Settings from environment
backend/app/database.py               # engine, SessionLocal, Base, get_db
backend/app/security.py               # hashing, JWT, get_current_user (cookie)
backend/app/categories.py             # CATEGORIES list
backend/app/models.py                 # User, Expense
backend/app/schemas.py                # Pydantic schemas
backend/app/services/__init__.py
backend/app/services/auth_service.py  # register, authenticate
backend/app/services/expense_service.py  # expense CRUD and filters
backend/app/services/summary_service.py  # aggregation
backend/app/routers/__init__.py
backend/app/routers/auth.py           # /api/auth/*
backend/app/routers/expenses.py       # /api/expenses/*
backend/app/routers/summary.py        # /api/summary/*
backend/app/routers/categories.py     # /api/categories
backend/tests/conftest.py             # temp DB, TestClient, auth helper
backend/tests/test_auth_api.py        # US-1
backend/tests/test_expenses_api.py    # US-2, US-3, US-4
backend/tests/test_summary_api.py     # US-5, US-6
frontend/package.json                 # react, react-router-dom, recharts, tailwindcss, vite, vitest
frontend/vite.config.js               # dev server 5173, proxy /api -> http://localhost:8000
frontend/index.html
frontend/tailwind.config.js
frontend/postcss.config.js
frontend/src/main.jsx                 # entry, router, providers
frontend/src/App.jsx                  # routes and ProtectedRoute
frontend/src/index.css                # Tailwind directives and base styles
frontend/src/api/client.js            # fetch wrapper and endpoint functions
frontend/src/context/AuthContext.jsx  # session state
frontend/src/utils/format.js          # formatCurrency, formatMonth
frontend/src/components/Layout.jsx    # app shell and nav
frontend/src/components/ui.jsx        # Button, Input, Select, Card, Spinner, EmptyState, ErrorAlert, Toast
frontend/src/components/ExpenseForm.jsx   # add/edit modal form
frontend/src/components/ExpenseTable.jsx  # transaction list
frontend/src/components/ConfirmDialog.jsx # delete confirmation
frontend/src/components/SummaryCards.jsx  # KPI cards
frontend/src/components/CategoryPieChart.jsx  # pie chart
frontend/src/components/MonthlyBarChart.jsx   # bar chart
frontend/src/pages/LoginPage.jsx
frontend/src/pages/RegisterPage.jsx
frontend/src/pages/DashboardPage.jsx
frontend/src/pages/TransactionsPage.jsx
frontend/tests/format.test.js         # utility tests
README.md                             # setup and run instructions
.gitignore
```

## Data
- `users: id INTEGER PK, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, created_at TEXT NOT NULL`
- `expenses: id INTEGER PK, user_id INTEGER FK users.id NOT NULL (indexed), amount_cents INTEGER NOT NULL, date TEXT NOT NULL (YYYY-MM-DD), category TEXT NOT NULL, description TEXT NULL, created_at TEXT NOT NULL`

## API
Cookie `access_token` (HttpOnly, SameSite=Lax) authenticates every endpoint except register, login and categories. Money is exposed as `amount` (number, 2 decimals) and stored as `amount_cents`.

- `POST /api/auth/register  body {email, password}  → 201 {id, email}` (409 if the email exists; password min 8 chars)
- `POST /api/auth/login  body {email, password}  → 200 {id, email}` and sets the cookie (401 `{detail}` on bad credentials)
- `POST /api/auth/logout → 204` and clears the cookie
- `GET /api/auth/me → 200 {id, email}` (401 if not authenticated)
- `GET /api/categories → 200 ["Food","Transport","Bills","Shopping","Entertainment","Health","Other"]`
- `POST /api/expenses  body {amount, date, category, description?} → 201 {id, amount, date, category, description, created_at}`
- `GET /api/expenses?category=&month=YYYY-MM → 200 [{id, amount, date, category, description, created_at}]` (newest first: date desc, id desc)
- `PUT /api/expenses/{id}  body {amount, date, category, description?} → 200 {id, amount, date, category, description, created_at}` (404 if not owned)
- `DELETE /api/expenses/{id} → 204` (404 if not owned)
- `GET /api/summary → 200 {total_all_time, current_month_total, current_month, recent: [expense x5]}`
- `GET /api/summary/monthly → 200 [{month: "YYYY-MM", total}]` (ascending)
- `GET /api/summary/by-category?month=YYYY-MM → 200 [{category, total}]` (month optional; all-time if omitted)

## Conventions
- JSON fields are snake_case. Dates are ISO `YYYY-MM-DD`, months are `YYYY-MM`.
- Errors are `{detail}` with the matching HTTP status. Validation errors are 422.
- Run commands: backend from `backend/` with `uvicorn app.main:app --port 8000`; frontend from `frontend/` with `npm run dev` (port 5173).
- Emails are stored lowercase. The frontend sends requests with `credentials: "include"`.
