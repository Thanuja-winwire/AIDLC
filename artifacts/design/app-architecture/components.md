# Components

Single unit: Expense Tracker App. Backend layering: routers -> services -> SQLAlchemy models.

## Backend (FastAPI)
| Component | Responsibility |
|---|---|
| AuthRouter / AuthService | Register, login, forgot/reset password, JWT issue and verification |
| ExpenseRouter / ExpenseService | Expense CRUD, filtering, sorting, pagination, per-user isolation |
| SummaryRouter / SummaryService | Totals, monthly summaries, category breakdown, monthly trend |
| CategoryRouter | Returns the fixed category list |
| EmailService | Sends reset email via SMTP, or logs link in dev |
| Security module | Password hashing, token hashing, JWT helpers, current-user dependency |
| Models / DB | SQLAlchemy models (User, PasswordResetToken, Expense), session management |
| Schemas | Pydantic request/response models |
| Config | Environment-based settings |

## Frontend (React, React Router, Tailwind, Recharts)
| Component | Responsibility |
|---|---|
| ApiClient | Small fetch wrapper adding the auth token and parsing errors |
| AuthContext + hooks | Holds token and user, login/logout, protected routes |
| Pages | Login, Register, ForgotPassword, ResetPassword, Dashboard, Transactions |
| ExpenseForm / ExpenseModal | Add and edit expense, validation |
| ExpenseTable + Filters | History list, filters, sort, pagination, delete confirmation |
| Dashboard widgets | TotalsCards, CategoryChart (donut), TrendChart (bar), RecentTransactions, MonthPicker |
| Layout / UI kit | App shell, nav, buttons, inputs, empty/loading/error states |

## Interfaces
Frontend talks to backend only through the REST API in code-map.md (JSON, bearer token).
