# Application Architecture — Personal Expense Tracker

## Overview
A single deployable unit made of a FastAPI + SQLite backend and a React SPA. It satisfies US-1 to US-6 and FR-1 to FR-8 from `specs.md` and `stories.md`.

## Decisions (from approved plan answers)
| Area | Decision |
|---|---|
| Backend layering | Routers, then services, then SQLAlchemy models |
| Frontend | React + Vite + React Router, Tailwind CSS, Recharts |
| Aggregation | Backend SQL aggregation via summary endpoints |
| Token storage | HttpOnly cookie set by the backend (SameSite=Lax, CORS allow-list with credentials) |

## Design documents
- [components.md](components.md): components and responsibilities
- [component-methods.md](component-methods.md): method signatures
- [services.md](services.md): services and orchestration
- [component-dependency.md](component-dependency.md): dependency matrix and data flow
- [code-map.md](code-map.md): the exact files, data, API and conventions every story builds into

## Architecture summary
```
Browser (React SPA, Tailwind, Recharts)
   |  /api/*  (Vite proxy in dev, cookie same-origin)
FastAPI routers -> services -> SQLAlchemy -> SQLite
```

## Story coverage
| Story | Backend | Frontend |
|---|---|---|
| US-1 Auth | auth router/service, security | Login/Register pages, AuthContext, ProtectedRoute |
| US-2 Add expense | expenses create | ExpenseForm, DashboardPage and TransactionsPage actions |
| US-3 Edit/delete | expenses update/delete | ExpenseForm (edit), ConfirmDialog |
| US-4 History | expenses list with filters | TransactionsPage, ExpenseTable, filters |
| US-5 Dashboard | summary overview, monthly | DashboardPage, SummaryCards, recent list |
| US-6 Charts | by-category, monthly | CategoryPieChart, MonthlyBarChart |

## Cross-cutting
- **Security:** bcrypt, JWT expiry, user-scoped queries, 404 on foreign ids, restricted CORS, Pydantic validation.
- **Local wiring:** the backend runs on 8000, and the Vite dev server on 5173 proxies `/api` to it.
- **UI quality:** one Tailwind design system with designed empty, loading and error states (see the baseline in the specification).
