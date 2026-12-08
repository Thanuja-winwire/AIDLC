# Business Logic Model: backend

## Status state machine
```
Placed -> Picked Up -> In Process -> Ready -> Out for Delivery -> Delivered
  |           |            |           |              |
  +-----------+------------+-----------+--------------+--> Cancelled
```
Customers may cancel only from Placed.

## Flow: register and login
1. Validate input (BR-02); check email is unused.
2. Hash the password, create a customer user, return a token and the user.
3. Login: verify the hash and is_active; issue a token carrying user id and role.

## Flow: create order
1. Resolve the customer: own id for a customer; the supplied customer_id for staff or admin (must be an active customer).
2. Validate windows and dates (BR-12, BR-13).
3. For each item, load the active service, snapshot its price, compute the line total.
4. Persist the order with status Placed and the total; write the first history row.
5. Create two unassigned DeliveryTasks (pickup, delivery).
6. Return the order detail.

## Flow: change status
1. Load the order. Reject if terminal.
2. Compute the next allowed status (the following step, or Cancelled).
3. If the requested status is not allowed, return 409. Otherwise update and append history.

## Flow: cancel
- Customer: owner only, status must be Placed. Staff or admin: any open status.
- Uses the same history write as a status change.

## Flow: assign partner
1. Load the order and the task for the kind. Reject if the order is Cancelled or the task is complete.
2. Validate the partner. Set partner_id. Return the task.

## Flow: partner completes task
1. Load the task; check partner_id equals the caller and not yet complete.
2. Check the order is in the expected state (BR-23). If not, 409.
3. Mark the task complete with the time; move the order forward and write history. Both happen in one transaction.

## Flow: record payment
1. Reject if the order is Cancelled. Validate amount and method.
2. Insert the Payment with the recorder and time.
3. Recompute amount_paid and payment_status for the response.

## Flow: submit feedback
1. Check ownership, status Delivered, no existing feedback, rating range.
2. Persist the feedback.

## Flow: dashboard (admin)
Return counts of orders by status, total revenue (sum of payments), outstanding balance (sum of totals of non-cancelled orders minus payments), average rating and feedback count.

## Flow: startup
Create tables if missing. If no admin exists, create one from configured email and password.

## Reads
- Order list filters by status. Customers see their own; staff and admin see all.
- Order detail includes items, history, tasks (with partner name), payments, amount_paid, payment_status and feedback if present.
- Partner task list returns their tasks with an order summary (customer name, address, phone, window, date), ordered by date.
