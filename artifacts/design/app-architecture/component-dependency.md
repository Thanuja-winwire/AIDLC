# Component Dependencies and Data Flow

## Dependency matrix (backend)
| Component | Depends on |
|---|---|
| routers | schemas, core.deps (auth/roles), services |
| auth_service | models.User, core.security |
| user_service | models.User, core.security |
| catalog_service | models.Service |
| order_service | models (Order, OrderItem, Service, DeliveryTask, OrderStatusHistory) |
| delivery_service | models.DeliveryTask, models.User, order_service |
| payment_service | models.Payment, models.Order |
| feedback_service | models.Feedback, models.Order |
| dashboard_service | models (Order, Payment, Feedback) |
| core | SQLAlchemy, passlib/bcrypt, python-jose |

No circular dependencies: delivery_service -> order_service only.

## Frontend -> backend
Pages -> hooks (TanStack Query) -> api client -> backend REST (`/api/...`). AuthContext supplies the token to the api client.

## Data flow (text diagram)
```
Browser (React) -> api client (Bearer JWT) -> FastAPI router
   -> require_roles -> service -> SQLAlchemy -> SQLite/PostgreSQL
```

## Local dev wiring
- Backend on port 8000; routes mounted under `/api`; CORS allows `http://localhost:5173`.
- Vite dev server on 5173 with proxy `/api` -> `http://localhost:8000`; frontend calls relative `/api/...` paths.
