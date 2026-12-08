# Business Rules: backend

## Accounts and access (US-01, US-08)
- BR-01 Self-registration always creates a customer. Staff, partner and admin accounts are created only by an admin.
- BR-02 Email must be unique, password at least 8 characters, name and phone required.
- BR-03 Inactive users cannot log in, and their existing tokens are rejected.
- BR-04 Users are never deleted, only deactivated. An admin cannot deactivate themselves.
- BR-05 One default admin is seeded at startup from configuration if no admin exists.
- BR-06 Customers see only their own orders, payments and feedback. Partners see only their own tasks.

## Services and pricing (US-07)
- BR-07 Services are never deleted. DELETE soft-deactivates (is_active = false).
- BR-08 Inactive services cannot be added to new orders. Existing orders keep their snapshot price.
- BR-09 Price must be positive. Price changes affect only future orders.

## Orders and scheduling (US-02, US-03, US-05)
- BR-10 An order needs at least one item. Each service must be active. Quantity must be positive, whole for unit = item.
- BR-11 Line total = quantity x unit_price. Order total = sum of line totals.
- BR-12 Windows must be Morning, Afternoon or Evening. Pickup and delivery dates must not be in the past.
- BR-13 Delivery date must be on or after the pickup date.
- BR-14 Only staff and admin may set customer_id on creation. A customer's orders always use their own id.
- BR-15 Rescheduling is allowed only while the order is open and before the related task is completed. The same date and window rules apply.

## Status transitions (US-05)
- BR-16 Allowed forward path only, with no skipping and no going back: Placed > Picked Up > In Process > Ready > Out for Delivery > Delivered.
- BR-17 Cancelled is reachable from any open status by staff or admin. A customer may cancel only while Placed.
- BR-18 Delivered and Cancelled are terminal. Any other change returns 409.
- BR-19 Every change appends an OrderStatusHistory row (status, actor, note, time). The initial Placed row is written at creation.

## Delivery tasks (US-06, US-10)
- BR-20 Each order has at most one pickup task and one delivery task. Both are created, unassigned, with the order.
- BR-21 Staff or admin assign or reassign a partner who is active and has the delivery_partner role. Completed tasks cannot be reassigned.
- BR-22 A partner may complete only their own task, and only once.
- BR-23 Completing a pickup task sets the order to Picked Up only if the order is Placed. Completing a delivery task sets it to Delivered only if the order is Out for Delivery. If the order is not in the expected state, return 409 and leave the task incomplete.
- BR-24 Cancelled orders cannot have tasks assigned or completed.

## Payments (US-06, US-03)
- BR-25 Staff or admin record payments. Amount must be positive and the method must be cash, upi or card.
- BR-26 Overpayment is allowed. The state becomes Paid when amount_paid >= total.
- BR-27 Payments on Cancelled orders are rejected with 409.
- BR-28 Payments cannot be edited or deleted.

## Feedback (US-04, US-09)
- BR-29 Only the owning customer may submit feedback, only for a Delivered order, once per order. Rating must be 1 to 5.
- BR-30 Staff and admin may read all feedback. Comments are optional, max 1000 characters.

## Error mapping
400/422 validation, 401 unauthenticated, 403 wrong role or not owner, 404 missing, 409 state conflict or duplicate.
