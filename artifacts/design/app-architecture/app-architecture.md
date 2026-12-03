# Application Architecture - Laundry Management App

## Style
Two deployable units: a FastAPI monolith (layered: routers -> services -> SQLAlchemy models) and a React SPA. REST/JSON, stateless JWT auth, SQLite by default, PostgreSQL via `DATABASE_URL`.

```
+-----------+   /api (JWT)   +-----------------+      +----------+
| React SPA | -------------> | FastAPI backend | ---> | SQLite / |
| (Vite)    | <------------- | routers+services|      | Postgres |
+-----------+      JSON      +-----------------+      +----------+
```

## Documents
- Components: [components.md](components.md)
- Methods: [component-methods.md](component-methods.md)
- Services: [services.md](services.md)
- Dependencies and data flow: [component-dependency.md](component-dependency.md)
- Files, data, API, conventions: [code-map.md](code-map.md)

## Requirement coverage
| FR | Backend | Frontend |
|---|---|---|
| FR-1 Auth/Users | auth, users | Login, Register, Admin Users |
| FR-2 Customers | customers | Staff Customers, Customer Profile |
| FR-3 Catalog | services | Admin Catalog |
| FR-4 Orders | orders, order_service | NewOrder, MyOrders, Staff Orders |
| FR-5 Status | status_service | OrderDetail, OrderTracking |
| FR-6 Scheduling | slots, orders schedule | Admin Slots, NewOrder, OrderDetail |
| FR-7 Assignment | tasks | OrderDetail, Delivery Tasks |
| FR-8 Payments | payments | OrderDetail, OrderTracking |
| FR-9 Feedback | feedback | Feedback page |

## Key decisions
- Price snapshot in order_items so catalog changes never alter past orders.
- Each order creates a pickup and a delivery task at creation; assignment sets partner on a task.
- Status changes go through one function enforcing transitions and role permission.
- Admin account seeded at startup from env (ADMIN_EMAIL, ADMIN_PASSWORD).
- Server-side role guards on every route; frontend guards are UX only.
