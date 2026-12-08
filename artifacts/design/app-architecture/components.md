# Components

## Backend (FastAPI, layered: router -> service -> SQLAlchemy models)

| Component | Responsibility | Stories |
|---|---|---|
| core (config, db, security, deps) | Settings, SQLAlchemy engine/session, create_all on startup, password hashing, JWT, `get_current_user`, `require_roles(...)` | US-01 |
| models | SQLAlchemy entities: User, Service, Order, OrderItem, OrderStatusHistory, DeliveryTask, Payment, Feedback | all |
| schemas | Pydantic request/response models and validation | all |
| auth router/service | Register customer, login, current user | US-01 |
| users router/service | Admin creates/lists/deactivates staff and partner accounts; staff list customers | US-01, US-08 |
| services router/service | Service catalog CRUD with price and active flag | US-07 |
| orders router/service | Create order, totals, list/get, cancel, status transitions with history, reschedule | US-02, 03, 05 |
| deliveries router/service | Assign partner to pickup/delivery task, partner task list, mark complete | US-06, 10 |
| payments router/service | Record payment, derive payment state, list per order | US-03, 06 |
| feedback router/service | Submit feedback (delivered, one per order), list | US-04, 09 |
| dashboard router/service | Admin counts by status, revenue, average rating | US-09 |

## Frontend (React, Vite, React Router, TanStack Query, Tailwind CSS)

| Component | Responsibility |
|---|---|
| api client | fetch wrapper adding the bearer token, error normalisation |
| AuthContext | token, current user, login/logout, role |
| Routing and guards | `ProtectedRoute` by role, role-based home redirect |
| Layout | App shell, sidebar/top nav per role, toasts |
| UI kit | Button, Input, Select, Card, Badge (status), Table, Modal, Spinner/Skeleton, EmptyState, ErrorState |
| Auth pages | Login, Register |
| Customer pages | My orders, New order, Order detail (status, payments, feedback form) |
| Staff pages | Orders list, Order detail (status, schedule, payments, assign), New order for customer, Customers |
| Admin pages | Dashboard, Services, Users, Feedback (plus staff pages) |
| Partner pages | My tasks (pickup/delivery, mark complete) |
