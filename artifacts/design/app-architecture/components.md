# Components — Personal Expense Tracker

Single unit `expense-tracker`. Backend is layered routers -> services -> SQLAlchemy models. The frontend is React + Vite + React Router + Tailwind CSS + Recharts.

## Backend (FastAPI)

| Component | Purpose | Responsibilities |
|---|---|---|
| Core/Config | App factory and settings | Settings (secret, token expiry, CORS origin, DB URL), DB engine/session, FastAPI app, router registration, CORS with credentials |
| Security | Password and token handling | bcrypt hash/verify, JWT create/decode, `get_current_user` dependency reading the HttpOnly cookie |
| Models | Persistence | SQLAlchemy `User` and `Expense` models |
| Schemas | API contracts | Pydantic request/response models and validation (amount > 0, category in fixed list, valid date) |
| Auth module | Account lifecycle | Routers and service for register, login (sets cookie), logout (clears cookie), me |
| Expenses module | Expense CRUD and history | Routers and service for create, list with filters, update, delete; ownership enforcement |
| Summary module | Aggregation | SQL aggregation for totals, monthly summary, category breakdown, recent transactions |
| Categories | Fixed category list | Single source of truth for the 7 predefined categories, exposed by endpoint |

## Frontend (React)

| Component | Purpose | Responsibilities |
|---|---|---|
| API client | HTTP layer | Fetch wrapper with `credentials: "include"`, error normalisation to `{detail}`, one function per endpoint |
| AuthContext | Session state | Holds current user, login/register/logout actions, bootstraps with `/api/auth/me` |
| Routing / ProtectedRoute | Navigation | Routes `/login`, `/register`, `/` (dashboard), `/transactions`; redirects unauthenticated users |
| Layout | App shell | Sidebar/top nav, user menu, logout, responsive container |
| Pages | Screens | LoginPage, RegisterPage, DashboardPage, TransactionsPage |
| ExpenseForm (modal) | Add/edit | Validated form for amount, date, category, description; used for both create and edit |
| ExpenseTable / filters | History | Newest-first list, category and month filters, edit and delete actions, empty state |
| ConfirmDialog | Delete confirmation | Confirm before delete |
| SummaryCards | Dashboard KPIs | All-time total, current month total |
| CategoryPieChart / MonthlyBarChart | Charts | Recharts pie by category and bar per month, with empty and loading states |
| UI primitives | Design system | Button, Input, Select, Card, Spinner/Skeleton, EmptyState, ErrorAlert, Toast |
