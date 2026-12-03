# Unit of Work

## Unit: expense-tracker (single unit)

**Type**: Monolithic application with two logical modules.

**Responsibilities**
- Auth module: register, login and logout using hashed passwords and JWT.
- Expense module: add, edit, delete and categorize expenses, with transaction history and filters.
- Summary module: totals, monthly summary, and data for the pie and bar charts.
- Frontend module: React dashboard, expense forms, history table and charts.

**Stack**: FastAPI, SQLite, React.

## Code Organization (greenfield)
```
code/
  backend/    FastAPI app, models, routers (auth, expenses, summary), tests
  frontend/   React app: pages, components, API client, charts
  README.md
```
Local dev wiring: the frontend uses a dev proxy or base URL pointing to the backend port.
