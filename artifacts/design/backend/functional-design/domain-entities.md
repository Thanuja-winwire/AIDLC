# Domain Entities: backend

Field lists follow `app-architecture.md`. This file adds relationships, constraints and derived values.

## Entities and relationships
- **User** (1) — (N) **Order** as customer. Role is one of admin, staff, delivery_partner, customer.
- **Order** (1) — (N) **OrderItem**, (N) **OrderStatusHistory**, (0..2) **DeliveryTask**, (N) **Payment**, (0..1) **Feedback**.
- **Service** (1) — (N) **OrderItem**. The item stores a price snapshot.
- **DeliveryTask** (N) — (0..1) **User** as partner (role delivery_partner).

## Constraints
| Entity | Constraint |
|---|---|
| User | email unique (case-insensitive); password stored only as a hash; role immutable after creation |
| Service | name unique; price > 0; unit in {item, kg} |
| Order | status in the status set; total = sum of line totals; at least one item |
| OrderItem | quantity > 0 (kg may be fractional, items must be whole); unit_price copied from Service at creation |
| DeliveryTask | unique (order_id, kind); kind in {pickup, delivery}; partner must be an active delivery_partner |
| Payment | amount > 0; method in {cash, upi, card}; immutable once recorded |
| Feedback | one per order; rating 1 to 5; order must be Delivered and owned by the author |

## Enumerations
- Status: Placed, Picked Up, In Process, Ready, Out for Delivery, Delivered, Cancelled
- Open statuses: every status except Delivered and Cancelled
- Time window: Morning (8-12), Afternoon (12-4), Evening (4-8)

## Derived values
- `amount_paid` = sum of Payment.amount for the order
- `payment_status` = Unpaid if amount_paid = 0; Partial if 0 < amount_paid < total; Paid if amount_paid >= total
- An order is a pickup-complete or delivery-complete order when the matching task has is_completed true.
