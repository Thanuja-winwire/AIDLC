# Component Dependencies

## Backend dependency matrix (row depends on column)

| | Config | Security | Models | Schemas | Auth svc | Expense svc | Summary svc |
|---|---|---|---|---|---|---|---|
| Auth router | x | x | | x | x | | |
| Expenses router | x | x | | x | | x | |
| Summary router | x | x | | x | | | x |
| Categories router | | x | | | | | |
| Auth svc | | x | x | | | | |
| Expense svc | | | x | x | | | |
| Summary svc | | | x | x | | | |
| Security | x | | x | | | | |

Rules: routers never touch models directly, services never import routers, and models import nothing from the application layers.

## Frontend dependencies
- Pages depend on AuthContext, the API client, and the shared components.
- Components depend only on UI primitives and utilities.
- Only the API client performs HTTP calls.

## Communication
- Browser to Vite dev server (5173) to `/api/*` proxy to FastAPI (8000), so the cookie is same-origin in development.
- Backend CORS allows `http://localhost:5173` with credentials.
- JSON over REST.

```
+---------+   /api (cookie)   +----------+     +----------+     +--------+
| React   | ----------------> | Routers  | --> | Services | --> | SQLite |
| (Vite)  | <---------------- | (FastAPI)| <-- |          | <-- |        |
+---------+      JSON         +----------+     +----------+     +--------+
```

## Data flow: add expense
1. ExpenseForm validates input and calls `expenses.create`.
2. POST `/api/expenses` runs `get_current_user`, then `ExpenseService.create_expense`.
3. The response is the new expense, and the table and dashboard refetch.
