# Services and Orchestration

Routers are thin: validate input (Pydantic), resolve the current user, enforce role via `require_roles`, call one service method, return a schema. Business rules live only in services.

## Orchestration
- **Create order**: order_service creates Order + OrderItems (price snapshot) + two DeliveryTasks (pickup, delivery) + first OrderStatusHistory, in one transaction.
- **Status change**: order_service validates the transition and actor, updates the order, appends history.
- **Task completion**: delivery_service marks the task done and calls order_service.change_status internally, so rules and history stay in one place.
- **Payment**: payment_service records the row; payment state is derived on read (no stored flag to drift).

## Status transition table
| From | To | Allowed actors |
|---|---|---|
| Placed | Picked Up | staff, admin, delivery_partner (via pickup task) |
| Placed | Cancelled | customer (own), staff, admin |
| Picked Up | In Process | staff, admin |
| In Process | Ready | staff, admin |
| Ready | Out for Delivery | staff, admin |
| Out for Delivery | Delivered | staff, admin, delivery_partner (via delivery task) |

Any other transition is rejected with 409.

## Role access matrix
| Area | Admin | Staff | Partner | Customer |
|---|---|---|---|---|
| Users (create staff/partners) | yes | no | no | no |
| Customers list | yes | yes | no | no |
| Services write | yes | no | no | no |
| Services read (active) | yes | yes | yes | yes |
| Orders create | yes | yes | no | own |
| Orders read | all | all | no | own |
| Status/reschedule | yes | yes | via tasks | cancel own |
| Assign partner | yes | yes | no | no |
| Payments record | yes | yes | no | no |
| Payments read | yes | yes | no | own |
| Feedback submit | no | no | no | own |
| Feedback read | yes | yes | no | own |
| Dashboard | yes | no | no | no |
