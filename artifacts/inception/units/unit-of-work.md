# Units of Work

## Unit 1: Expense Tracker App (single unit)
A monolithic application deployed locally, made up of a backend service and a frontend, with logical modules.

### Responsibilities
- Authentication: registration, login, password reset by email
- Expenses: add, edit, delete, fixed categories (Food, Transport, Bills, Shopping, Entertainment, Other)
- Transaction history: filterable and paginated
- Dashboard: totals, monthly summary, category and trend charts
- Per-user data isolation

### Logical Modules
| Module | Layer | Purpose |
|---|---|---|
| auth | backend + frontend | Register, login, reset password |
| expenses | backend + frontend | Expense CRUD and history |
| summaries | backend + frontend | Totals, monthly summaries, chart data |
| dashboard | frontend | Layout, charts, navigation |

### Code Organization Strategy (greenfield)
```
code/
  backend/    FastAPI app, SQLite models, routers (auth, expenses, summaries), tests
  frontend/   React app: pages, components, API client, tests
  README.md
```
Both parts are developed and built together, and the frontend is configured to call the backend's default local port.
