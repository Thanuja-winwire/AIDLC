# US-5: Create and manage orders, status and schedules — code generation plan
**Goal**: Staff can register a customer, create an order for them, move it through its statuses with a full history, and reschedule its slots · **Already in place**: on the main — models `Order`, `OrderItem`, `DeliveryTask`, `Payment`, `Service`, `User`, `core/deps.py` (`require_roles`), `conftest.py` fixtures, routers for payments, assignments, services and deliveries, and the staff page shell `ManageOrderDetail.jsx` (which says US-5 adds the status and schedule controls). Not merged yet: US-2 (`POST /api/orders`, `order_service.py`, `schemas/order.py`, `routers/orders.py`) and US-3 (order reads and cancel). To avoid clashing with them, this story uses its own new files for its routes and logic.

## Steps
1. Backend data and rules (shared model change): add `OrderStatusHistory` (id, order_id, status, changed_by, note, changed_at) to `models/order.py` and export it. New `services/order_status.py` holds the allowed-transition table (BR-16 to BR-18, documented in its docstring and the README) and `change_status`, which rejects invalid moves with 409 and writes a history row with the staff user and time (BR-19). New `services/order_schedule.py`: `reschedule` (open orders only, valid windows, dates not in the past, delivery on or after pickup, pickup slot locked once the pickup task is done — BR-12, BR-13, BR-15).
2. Staff order creation and customer registration: `services/staff_order_service.py` — `register_customer` (customer role, unique email, password of 8+ characters, BR-01/BR-02) and `create_order_for_customer` (items validated and priced from active services, snapshot price, totals, first history row "Placed", unassigned pickup and delivery tasks, `created_by` = staff, BR-10 to BR-14, BR-19, BR-20).
3. API in a new router `routers/order_management.py` (staff and admin only), registered in `main.py`: `POST /api/orders/{id}/status` `{status, note}`, `PUT /api/orders/{id}/schedule`, `POST /api/manage/customers`, `POST /api/manage/orders` `{customer_id, items, pickup_date, pickup_window, delivery_date, delivery_window, notes?}` (OpenAPI summaries and response codes: 400/401/403/404/409). Schemas in `schemas/order_management.py`. The customer sees the new slot and status through the order read that US-3 owns, because they are saved on the same `Order` row.
4. Backend tests, tagged US5-AC1 to AC3, plus extra tests for the full forward path, cancel, customer registration and staff order creation.
5. Frontend: extend `ManageOrderDetail.jsx` (status buttons showing only allowed next steps, note field, history timeline, reschedule form that is disabled for Delivered and Cancelled orders); new `ManageOrderNew.jsx` (route `/manage/orders/new`: register a customer, pick the customer, build items, choose slots); components `StatusControl.jsx`, `ScheduleForm.jsx`, `StatusHistory.jsx`; hooks in `hooks/useOrderManagement.js`; route entries in `App.jsx`; vitest tests.
6. README: add the allowed status transitions and the new endpoints (keeping `## Setup`, `## Run`, `## Test`).

## Tests
`code/backend/tests/test_us5_order_management.py` → US5-AC1 (Placed → Picked Up records history with the staff user), US5-AC2 (Delivered → In Process returns 409), US5-AC3 (new delivery slot saved and visible on the order) · `code/frontend/src/__tests__/ManageOrderDetail.test.jsx`, `ManageOrderNew.test.jsx`, `StatusControl.test.jsx`, `ScheduleForm.test.jsx` → page and component coverage (each test named with its tag where it checks a criterion)

## File to User Story Map
| File | Story |
|---|---|
| `code/backend/app/services/order_status.py` | US-5: Create and manage orders, status and schedules |
| `code/backend/app/services/order_schedule.py` | US-5: Create and manage orders, status and schedules |
| `code/backend/app/services/staff_order_service.py` | US-5: Create and manage orders, status and schedules |
| `code/backend/app/schemas/order_management.py` | US-5: Create and manage orders, status and schedules |
| `code/backend/app/routers/order_management.py` | US-5: Create and manage orders, status and schedules |
| `code/backend/tests/test_us5_order_management.py` | US-5: Create and manage orders, status and schedules |
| `code/frontend/src/pages/ManageOrderDetail.jsx` | US-5: Create and manage orders, status and schedules |
| `code/frontend/src/pages/ManageOrderNew.jsx` | US-5: Create and manage orders, status and schedules |
| `code/frontend/src/components/StatusControl.jsx` | US-5: Create and manage orders, status and schedules |
| `code/frontend/src/components/ScheduleForm.jsx` | US-5: Create and manage orders, status and schedules |
| `code/frontend/src/components/StatusHistory.jsx` | US-5: Create and manage orders, status and schedules |
| `code/frontend/src/hooks/useOrderManagement.js` | US-5: Create and manage orders, status and schedules |
| `code/frontend/src/__tests__/ManageOrderDetail.test.jsx` | US-5: Create and manage orders, status and schedules |
| `code/frontend/src/__tests__/ManageOrderNew.test.jsx` | US-5: Create and manage orders, status and schedules |
| `code/frontend/src/__tests__/StatusControl.test.jsx` | US-5: Create and manage orders, status and schedules |
| `code/frontend/src/__tests__/ScheduleForm.test.jsx` | US-5: Create and manage orders, status and schedules |

Shared files this story changes (not linked to a story, normal approval): `code/backend/app/models/order.py` (add `OrderStatusHistory`), `code/backend/app/models/__init__.py` (export it), `code/backend/app/main.py` (register the router), `code/frontend/src/App.jsx` (add the two `/manage/orders` routes), `code/README.md`.

## Questions
- **Existing files of other stories**: `ManageOrderDetail.jsx` was created by US-6 as a shell that explicitly leaves room for US-5. I'll add the status and schedule sections and keep its payment form and assignment panel untouched. `main.py`, `App.jsx` and `models/order.py` get one small change each (a router line, two routes, one model). OK?
- **Staff order creation route**: the design puts staff creation on `POST /api/orders` with `customer_id`, but that route is US-2's and unmerged (its plan accepts the customer role only). To avoid two stories editing one route, I'll put staff creation on `POST /api/manage/orders`. Would you rather I wait and extend US-2's `POST /api/orders` instead?
- **Customer picker**: `GET /api/users?role=customer` belongs to US-8. The order form will list customers through a small staff-only `GET /api/manage/customers` in this story's router (search by name or email). OK?
- **Cancel**: staff cancel is a status change to Cancelled through `POST /orders/{id}/status` (any open status, BR-17). The customer cancel button (`POST /orders/{id}/cancel`) stays with US-3.
- **Task sync**: a manual status change does not complete delivery tasks; task completion by partners (US-10) still drives Picked Up / Delivered on its own.
