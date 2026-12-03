# Component Dependencies

## Matrix (row depends on column)
| | Core | Auth | Catalog | Slots | Orders | Status | Assign | Payments | Feedback |
|---|---|---|---|---|---|---|---|---|---|
| Auth | x | | | | | | | | |
| Customers | x | x | | | | | | | |
| Catalog | x | x | | | | | | | |
| Slots | x | x | | | | | | | |
| Orders | x | x | x | x | | x | x | | |
| Status | x | x | | | x | | x | | |
| Assign | x | x | | | x | x | | | |
| Payments | x | x | | | x | | | | |
| Feedback | x | x | | | x | | | | |

(Orders/Status/Assign are tightly related; Status and Assign call each other only through service functions in one module package to avoid import cycles: Status owns transitions, Assign calls `change_status`.)

## Communication
- Frontend -> Backend: REST/JSON over `/api`, Bearer JWT. Dev: Vite proxy `/api` -> `http://localhost:8000`.
- Backend internal: synchronous function calls within one process and one DB session.

## Data flow (order lifecycle)
```
Customer/Staff -> POST /api/orders -> OrderService
  -> price snapshot + total -> Order, OrderItems, StatusHistory(Placed), 2 DeliveryTasks(pickup, delivery)
Staff -> POST /api/tasks/assign -> partner set
Partner -> PATCH /api/tasks/{id} -> StatusService -> Order status + history
Staff -> POST /api/orders/{id}/payments -> PaymentService -> payment_state
Customer -> POST /api/feedback (Delivered only)
```
