# Code Map

Code root: `code/`

## Files
```
backend/requirements.txt              # fastapi, uvicorn, sqlalchemy, pydantic, pyjwt, bcrypt, email-validator, pytest, httpx
backend/.env.example                  # SECRET_KEY, DATABASE_URL, FRONTEND_ORIGIN, SMTP_*
backend/app/__init__.py
backend/app/main.py                   # FastAPI app factory, CORS, registers routers
backend/app/config.py                 # env settings
backend/app/database.py               # engine, SessionLocal, Base, get_db
backend/app/models.py                 # User, PasswordResetToken, Expense
backend/app/schemas.py                # Pydantic models
backend/app/security.py               # hashing, JWT, get_current_user
backend/app/constants.py              # CATEGORIES list
backend/app/routers/__init__.py
backend/app/routers/auth.py           # /auth endpoints
backend/app/routers/expenses.py       # /expenses endpoints
backend/app/routers/summary.py        # /summary endpoints
backend/app/routers/categories.py     # /categories
backend/app/services/__init__.py
backend/app/services/auth_service.py
backend/app/services/expense_service.py
backend/app/services/summary_service.py
backend/app/services/email_service.py
backend/tests/conftest.py             # test client, temp DB
backend/tests/test_auth_api.py
backend/tests/test_expenses_api.py
backend/tests/test_summary_api.py
frontend/package.json                 # react, react-router-dom, recharts, tailwindcss, vite, vitest
frontend/index.html
frontend/vite.config.js               # dev proxy /api -> http://localhost:8000
frontend/tailwind.config.js
frontend/postcss.config.js
frontend/src/main.jsx                 # entry, router
frontend/src/index.css                # tailwind directives
frontend/src/App.jsx                  # routes, protected route
frontend/src/api/client.js            # fetch wrapper
frontend/src/context/AuthContext.jsx
frontend/src/hooks/useExpenses.js
frontend/src/hooks/useSummary.js
frontend/src/components/Layout.jsx
frontend/src/components/ui.jsx        # Button, Input, Card, Spinner, EmptyState, ErrorBanner
frontend/src/components/ExpenseForm.jsx
frontend/src/components/ExpenseTable.jsx
frontend/src/components/Filters.jsx
frontend/src/components/TotalsCards.jsx
frontend/src/components/CategoryChart.jsx
frontend/src/components/TrendChart.jsx
frontend/src/components/RecentTransactions.jsx
frontend/src/pages/LoginPage.jsx
frontend/src/pages/RegisterPage.jsx
frontend/src/pages/ForgotPasswordPage.jsx
frontend/src/pages/ResetPasswordPage.jsx
frontend/src/pages/DashboardPage.jsx
frontend/src/pages/TransactionsPage.jsx
frontend/tests/expenseForm.test.jsx
README.md                             # run instructions
.gitignore
```

## Data
- users: id INTEGER PK, email TEXT UNIQUE, password_hash TEXT, created_at TEXT
- password_reset_tokens: id INTEGER PK, user_id INTEGER FK, token_hash TEXT, expires_at TEXT, used BOOLEAN
- expenses: id INTEGER PK, user_id INTEGER FK, amount NUMERIC(12,2), date TEXT (YYYY-MM-DD), category TEXT, note TEXT NULL, created_at TEXT, updated_at TEXT

## API
All under `/api`; protected routes need `Authorization: Bearer <token>`. Errors: `{detail}`.
- POST /api/auth/register  body {email, password} -> 201 {id, email}
- POST /api/auth/login  body {email, password} -> 200 {access_token, token_type}
- POST /api/auth/forgot-password  body {email} -> 200 {detail}
- POST /api/auth/reset-password  body {token, new_password} -> 200 {detail}
- GET /api/auth/me -> 200 {id, email}
- GET /api/categories -> 200 {categories: [str]}
- POST /api/expenses  body {amount, date, category, note?} -> 201 {id, amount, date, category, note, created_at, updated_at}
- GET /api/expenses?category&date_from&date_to&sort_by(date|amount)&order(asc|desc)&page&page_size -> 200 {items: [expense], total, page, page_size}
- GET /api/expenses/{id} -> 200 expense
- PUT /api/expenses/{id}  body {amount, date, category, note?} -> 200 expense
- DELETE /api/expenses/{id} -> 204
- GET /api/summary/total -> 200 {all_time_total, current_month_total}
- GET /api/summary/monthly?month=YYYY-MM -> 200 {month, total, by_category: [{category, total}]}
- GET /api/summary/by-category?month=YYYY-MM -> 200 [{category, total}]
- GET /api/summary/trend?months=6 -> 200 [{month, total}]

## Conventions
- JSON snake_case; dates ISO 8601 (YYYY-MM-DD); months YYYY-MM; amounts as numbers with 2 decimals.
- Backend runs on port 8000, frontend dev server on 5173 with proxy of /api to 8000.
- Categories: Food, Transport, Bills, Shopping, Entertainment, Other.
- Backend layers: routers -> services -> models; no business logic in routers.
