# Domain Entities - Backend

Technology-agnostic model. Table and column types are in `app-architecture/code-map.md`.

## Entities and relationships
- **User** (admin | staff | delivery_partner | customer). Email unique, inactive users cannot log in.
- **Customer** profile. Optionally linked 1:1 to a User with role customer (self-registered). Staff-created customers may have no User.
- **Service** (catalog item): name, unit (kg | item), current price, active flag.
- **TimeSlot**: label, start and end time, active flag.
- **Order**: belongs to one Customer. Has status, total, payment state, pickup date + slot, delivery date + slot, creator.
- **OrderItem**: belongs to one Order. Snapshot of service name and unit price at order time, quantity, line total.
- **OrderStatusHistory**: append-only log of each status an order has held, with actor and note.
- **DeliveryTask**: each Order has exactly two (pickup, delivery). Optional assigned partner (User with role delivery_partner), status pending | assigned | done.
- **Payment**: belongs to one Order. Amount, method (cash | card | upi), reference, recorder, timestamp. Never edited or deleted.
- **Feedback**: at most one per Order. Rating 1-5, optional comment.

## Relationships
```
Customer 1---* Order 1---* OrderItem
Order 1---* OrderStatusHistory
Order 1---2 DeliveryTask *---0..1 User(partner)
Order 1---* Payment
Order 1---0..1 Feedback
Order *---1 TimeSlot (pickup), *---1 TimeSlot (delivery)
User 1---0..1 Customer
```

## Derived values
- `order.total` = sum of `line_total`.
- `line_total` = `unit_price` x `quantity`, rounded to 2 places.
- `paid_amount` = sum of payments for the order.
- `payment_state`: unpaid if paid = 0, paid if paid = total, otherwise partial.
