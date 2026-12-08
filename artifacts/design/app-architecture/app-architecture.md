# Application Architecture: Laundry Management

Consolidates components.md, component-methods.md, services.md and component-dependency.md. Decisions from the plan: three-layer backend, React Router + TanStack Query + context auth, Tailwind CSS, separate delivery_tasks table, tables created at startup (no migrations).

## Structure
- `code/backend/app/{core,models,schemas,routers,services}`, `code/backend/tests`
- `code/frontend/src/{api,auth,components,pages,hooks}`

## Data model (fields)
- **User**: id, name, email (unique), password_hash, phone, address, role (admin|staff|delivery_partner|customer), is_active, created_at
- **Service**: id, name, unit (item|kg), price, is_active
- **Order**: id, customer_id, status, pickup_date, pickup_window, delivery_date, delivery_window, total, notes, created_by, created_at
- **OrderItem**: id, order_id, service_id, quantity, unit_price (snapshot), line_total
- **OrderStatusHistory**: id, order_id, status, changed_by, note, changed_at
- **DeliveryTask**: id, order_id, kind (pickup|delivery), partner_id (nullable), is_completed, completed_at; unique (order_id, kind)
- **Payment**: id, order_id, amount, method (cash|upi|card), reference, paid_at, recorded_by
- **Feedback**: id, order_id (unique), customer_id, rating (1-5), comment, created_at

Payment state is derived (not stored). Order responses include `payment_status` and `amount_paid`.

## API (all under `/api`)
| Method and path | Roles | Purpose |
|---|---|---|
| POST /auth/register | public | customer self-register |
| POST /auth/login | public | returns `{access_token, user}` |
| GET /auth/me | any | current user |
| GET /users?role= | admin, staff (customers only) | list users |
| POST /users | admin | create staff/partner/admin |
| PATCH /users/{id} | admin | activate/deactivate |
| GET /services | any | list (`?active_only`) |
| POST /services, PUT /services/{id}, DELETE /services/{id} | admin | catalog CRUD |
| POST /orders | customer, staff, admin | create order (`customer_id` for staff) |
| GET /orders?status= | customer (own), staff, admin | list |
| GET /orders/{id} | owner, staff, admin | detail with items, history, tasks, payments |
| POST /orders/{id}/cancel | owner, staff, admin | cancel while Placed |
| POST /orders/{id}/status | staff, admin | `{status, note}` |
| PUT /orders/{id}/schedule | staff, admin | reschedule |
| PUT /orders/{id}/assignments/{kind} | staff, admin | `{partner_id}` for pickup/delivery |
| GET /deliveries/my | delivery_partner | own tasks with order summary |
| POST /deliveries/{task_id}/complete | delivery_partner | complete own task |
| POST /orders/{id}/payments | staff, admin | record payment |
| GET /orders/{id}/payments | owner, staff, admin | history |
| POST /orders/{id}/feedback | customer | submit |
| GET /feedback | staff, admin | list all |
| GET /dashboard | admin | summary |

Order create body: `{customer_id?, items:[{service_id, quantity}], pickup_date, pickup_window, delivery_date, delivery_window, notes?}`.

## Story traceability
US-01 auth, users; US-02 orders create, services; US-03 orders get/cancel, payments read; US-04 feedback; US-05 status, schedule; US-06 payments, assignments; US-07 services CRUD; US-08 users; US-09 dashboard, feedback list; US-10 deliveries.

## Frontend routes
`/login`, `/register`, `/` (role redirect), customer: `/orders`, `/orders/new`, `/orders/:id`; staff/admin: `/manage/orders`, `/manage/orders/:id`, `/manage/orders/new`, `/manage/customers`; admin: `/admin/dashboard`, `/admin/services`, `/admin/users`, `/admin/feedback`; partner: `/tasks`.

## Validation against stories
All 10 stories are covered by at least one backend endpoint and one frontend route. No circular dependencies.
