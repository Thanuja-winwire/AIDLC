# Business Logic Model - Backend

## Create order (OrderService.create)
1. Resolve customer: role customer -> own profile; otherwise customer_id required and must exist.
2. Validate dates and slots (BR-O5).
3. Load each service, require active; build items with snapshot name, price, quantity, line_total.
4. total = sum(line_total); payment_state = unpaid; status = placed.
5. Insert order, items, first history row, pickup task and delivery task (pending).
6. Commit once; return order detail.

## Reschedule (OrderService.reschedule)
1. Load order; check status against BR-O6.
2. Re-validate dates and slots; update fields. Task dates are derived from the order, so no task update.

## Change status (StatusService.change)
1. Load order, check role permission (Staff/Admin; Customer cancel via cancel endpoint).
2. Check the transition against the allowed map:
   placed -> picked_up, cancelled; picked_up -> processing, cancelled; processing -> ready; ready -> out_for_delivery; out_for_delivery -> delivered.
3. Invalid: 409. Valid: update status, append history, and sync tasks (picked_up marks pickup task done, delivered marks delivery task done).

## Assign task (AssignmentService.assign)
1. Load task and order; reject if order cancelled or task done.
2. Validate partner is active delivery_partner; set partner, status assigned.

## Partner completes task (AssignmentService.complete)
1. Task must belong to the partner and be assigned.
2. Check BR-D5, then call StatusService with the target status (picked_up or delivered) as system actor = the partner; mark task done.

## Record payment (PaymentService.record)
1. Reject cancelled orders and overpayment.
2. Insert payment; recompute paid_amount and payment_state.

## Submit feedback (FeedbackService.submit)
1. Order must belong to the customer and be delivered; no existing feedback.
2. Validate rating; insert.

## Startup
Create tables; if no admin exists, seed one from ADMIN_EMAIL and ADMIN_PASSWORD.

## Error mapping
Validation 422, not found 404, forbidden role 403, rule conflict (transition, overpayment, duplicate) 409, bad credentials 401.
