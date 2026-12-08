# Component Methods (backend service layer)

Each method raises a domain error (mapped to 400/403/404/409) on rule violations. `db` is the SQLAlchemy session.

## auth_service
- `register_customer(db, data: RegisterIn) -> User` — unique email; role=customer; hash password.
- `authenticate(db, email, password) -> str` — returns JWT; rejects inactive users.

## user_service
- `create_user(db, data: UserCreateIn) -> User` — Admin only; role in {staff, delivery_partner} (admin allowed).
- `list_users(db, role: str | None) -> list[User]`
- `set_active(db, user_id, active: bool) -> User`

## catalog_service
- `list_services(db, active_only: bool) -> list[Service]`
- `create_service(db, data)`, `update_service(db, id, data)`, `delete_or_deactivate(db, id)`

## order_service
- `create_order(db, actor, data: OrderCreateIn) -> Order` — customer uses own id; staff supplies customer_id; items must reference active services, quantity > 0; price snapshot per item; total computed; creates pickup and delivery DeliveryTasks; writes first history row (Placed).
- `list_orders(db, actor, status: str | None) -> list[Order]` — customers see own only; partners see none (use tasks).
- `get_order(db, actor, order_id) -> Order` — access check.
- `cancel_order(db, actor, order_id)` — customer own order or staff; only while Placed.
- `change_status(db, actor, order_id, new_status, note) -> Order` — validates transition table and actor role; appends history.
- `reschedule(db, actor, order_id, pickup_*, delivery_*)` — staff/admin; not for Delivered/Cancelled.

## delivery_service
- `assign_partner(db, actor, order_id, kind, partner_id) -> DeliveryTask` — staff/admin; partner must be active delivery_partner.
- `list_my_tasks(db, partner) -> list[DeliveryTask]`
- `complete_task(db, partner, task_id) -> DeliveryTask` — own task only; pickup completion moves order Placed -> Picked Up; delivery completion moves Out for Delivery -> Delivered.

## payment_service
- `record_payment(db, actor, order_id, data: PaymentIn) -> Payment` — staff/admin; amount > 0; not on Cancelled orders; must not exceed balance due.
- `list_payments(db, actor, order_id)`
- `payment_state(order) -> "unpaid" | "partial" | "paid"` — derived from sum of payments vs total.

## feedback_service
- `submit_feedback(db, customer, order_id, rating, comment)` — own order, Delivered, rating 1-5, one per order (409 otherwise).
- `list_feedback(db)` — staff/admin.

## dashboard_service
- `summary(db) -> {orders_by_status, revenue_collected, average_rating, feedback_count}`

## Frontend hooks (TanStack Query)
`useOrders`, `useOrder(id)`, `useCreateOrder`, `useChangeStatus`, `useServices`, `useUsers`, `usePayments(orderId)`, `useRecordPayment`, `useMyTasks`, `useCompleteTask`, `useAssignPartner`, `useFeedback`, `useSubmitFeedback`, `useDashboard`; `useAuth()` from AuthContext.
