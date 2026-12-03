# Components

## Backend (FastAPI, layered: router -> service -> SQLAlchemy models)
| Component | Responsibility | Interface |
|---|---|---|
| Auth & Users | Register, login (JWT), password hashing, role guard, user activation, Admin creation of Staff/Delivery Partners | `/api/auth/*`, `/api/users/*` |
| Customers | Customer profiles: create/search/edit by Staff/Admin, own profile view/edit | `/api/customers/*` |
| Catalog | Services and pricing (name, unit, price, active) | `/api/services/*` |
| Slots | Admin-configurable pickup/delivery time slots | `/api/slots/*` |
| Orders | Order + line items, price snapshot, total, scheduling/reschedule, cancel | `/api/orders/*` |
| Status | Status transitions, allowed-flow validation, history | `/api/orders/{id}/status` |
| Assignments | Delivery tasks (pickup/delivery), manual partner assignment, partner task list and updates | `/api/tasks/*` |
| Payments | Record payments, derive payment state | `/api/orders/{id}/payments` |
| Feedback | One rating/comment per delivered order | `/api/feedback/*` |
| Core | Config, DB session, security helpers, error handlers | internal |

## Frontend (React, Vite, React Router)
| Component | Responsibility |
|---|---|
| ApiClient | Fetch wrapper: base `/api`, bearer token, error normalisation |
| AuthContext | Token/user state, login/logout, role-based route guard |
| Layout | Role-based navigation shell, shared UI (Button, Card, Table, Badge, Spinner, EmptyState, ErrorBanner) |
| Admin pages | Users, Catalog, Slots, Overview, Feedback |
| Staff pages | Customers, Orders, Order detail (status, reschedule, assign, payments) |
| Delivery pages | My tasks, task update |
| Customer pages | Register/Login, Profile, New order, My orders, Order tracking, Feedback |
