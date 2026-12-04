# Application Architecture: Expense Tracker

Single unit, two parts: FastAPI + SQLite backend (routers -> services -> SQLAlchemy models) and a React SPA (React Router, plain hooks + fetch client, Tailwind CSS, Recharts).

## Decisions (from approved plan)
- Three-layer backend, no repository layer.
- No TanStack Query; hooks wrap the fetch client.
- Recharts for the donut and trend charts; Tailwind for styling.

## Overview
```
Browser (React SPA) --JSON/JWT--> FastAPI routers --> services --> SQLAlchemy --> SQLite
                                                     |
                                                     +--> EmailService --> SMTP / console
```

## Documents
- [components.md](components.md)
- [component-methods.md](component-methods.md)
- [services.md](services.md)
- [component-dependency.md](component-dependency.md)
- [code-map.md](code-map.md) - exact files, data, API and conventions

## Story coverage
- US-1 Register/Login: AuthRouter, AuthService, AuthContext, Login/Register pages
- US-2 Password reset: AuthService, EmailService, ForgotPassword/ResetPassword pages
- US-3 Expense CRUD: ExpenseRouter/Service, ExpenseForm
- US-4 History: ExpenseTable, Filters, TransactionsPage
- US-5 Dashboard: SummaryRouter/Service, TotalsCards, charts, RecentTransactions

## Validation
All components trace to a story; all dependencies are acyclic (routers -> services -> models); every spec API endpoint appears in the code map.
