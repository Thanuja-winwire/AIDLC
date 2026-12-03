# Component Methods (signatures; rules detailed in Functional Design)

## Auth & Users
- `register_customer(data: CustomerRegister) -> User`
- `login(email, password) -> TokenOut`
- `create_staff_user(data: UserCreate, role: staff|delivery_partner) -> User` (Admin)
- `set_user_active(user_id, active: bool) -> User` (Admin)
- `list_users(role: str|None) -> list[User]`
- `require_roles(*roles) -> Dependency` (guard)

## Customers
- `list_customers(q: str|None) -> list[Customer]`
- `create_customer(data) -> Customer`
- `get_customer(id) / update_customer(id, data) -> Customer`
- `get_my_profile(user) / update_my_profile(user, data) -> Customer`

## Catalog
- `list_services(active_only: bool) -> list[Service]`
- `create_service / update_service(id, data) -> Service`

## Slots
- `list_slots(active_only) -> list[TimeSlot]`
- `create_slot / update_slot(id, data) -> TimeSlot`

## Orders
- `create_order(user, data: OrderCreate) -> Order` (snapshots prices, computes total)
- `list_orders(user, status: str|None) -> list[Order]` (customer sees own only)
- `get_order(user, id) -> OrderDetail`
- `reschedule_order(id, pickup_slot_id, pickup_date, delivery_slot_id, delivery_date) -> Order`
- `cancel_order(user, id) -> Order`

## Status
- `change_status(user, order_id, new_status, note) -> Order`
- `get_history(user, order_id) -> list[StatusHistory]`

## Assignments
- `assign_partner(order_id, task_type, partner_id) -> DeliveryTask`
- `list_my_tasks(partner) -> list[DeliveryTask]`
- `update_task_status(partner, task_id, status) -> DeliveryTask`

## Payments
- `record_payment(user, order_id, data: PaymentCreate) -> Payment`
- `list_payments(user, order_id) -> list[Payment]`
- `compute_payment_state(order) -> unpaid|partial|paid`

## Feedback
- `submit_feedback(user, order_id, rating, comment) -> Feedback`
- `list_feedback(user) -> list[Feedback]`
