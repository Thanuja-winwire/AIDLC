# Business Rules: food-rescue-platform

## Authentication and Users
- BR-1: Email is unique and case-insensitive; password minimum 8 characters.
- BR-2: Donor and NGO accounts are PENDING until an Admin approves; PENDING, REJECTED and DEACTIVATED users cannot log in (403 with a clear message).
- BR-3: Volunteers are ACTIVE at registration. Admin accounts are seeded and cannot self-register.
- BR-4: Every route enforces role access: Donor (own listings and their requests), NGO (browse, own requests), Volunteer (task board, own tasks), Admin (all admin routes).
- BR-5: An Admin cannot deactivate their own account.

## Listings
- BR-6: Required: title, category, quantity_total > 0, unit, expiry_at, pickup_address, pickup window, allergen_notes (may be "None").
- BR-7: expiry_at must be in the future; window_end > window_start; window_end <= expiry_at.
- BR-8: Edit only while no APPROVED request exists; new quantity_total >= quantity_reserved.
- BR-9: Withdraw is blocked while any request is APPROVED.
- BR-10: Expiring soon means expiry_at is within 24 hours (fixed).
- BR-11: Expired or withdrawn listings are never shown in browsing and never accept requests.

## Requests
- BR-12: 0 < quantity <= remaining at submission; error includes the remaining amount.
- BR-13: One active (PENDING or APPROVED) request per NGO per listing.
- BR-14: Only ACTIVE NGOs may request.
- BR-15: Pending requests do not reserve quantity; reservation happens at approval.
- BR-16: Approval re-checks remaining quantity under a row lock; total reserved never exceeds quantity_total.
- BR-17: pickup_time must lie inside the listing's pickup window and be before expiry_at.
- BR-18: Quantity returns automatically to the listing when an APPROVED request is cancelled or closed.
- BR-19: Declined or cancelled requests cannot be reopened; the NGO submits a new one.
- BR-20: Fulfilment is chosen by the NGO at request time (SELF_PICKUP or VOLUNTEER_DELIVERY); a delivery task is created at approval only for delivery.

## Deliveries
- BR-21: Claim is allowed only when the task is OPEN; a concurrent loser receives 409 "already claimed".
- BR-22: A volunteer may release a CLAIMED task (before pickup); it returns to OPEN. Release after Picked Up is not allowed.
- BR-23: Only the owning volunteer can mark Picked Up or Delivered; status moves strictly in order.
- BR-24: Cancelled or closed requests cancel their tasks; cancelled tasks leave the board.

## Completion
- BR-25: A request is COMPLETED when the NGO confirms receipt (delivery) or the donor confirms handover (self-pickup).
- BR-26: Confirm receipt is unavailable until the task is DELIVERED. Self-pickup handover is unavailable before pickup_time.
- BR-27: Completed quantity is permanently consumed.

## Expiry
- BR-28: The expiry job runs every 5 minutes, is idempotent, and processes each listing in its own transaction.
- BR-29: On expiry, open requests become CLOSED, tasks CANCELLED, and affected users are notified.

## History and Notifications
- BR-30: A history record is written exactly once per terminal request state and is immutable.
- BR-31: Users see only their own history; Admin sees all.
- BR-32: Notifications are created for: new request, approval, decline, cancellation, claim, release, picked up, delivered, completed, expiry closure, account approval or rejection.
- BR-33: Users can read only their own notifications.

## Concurrency
- BR-34: Lock order is Listing, then DonationRequest, then DeliveryTask.
- BR-35: Submit, approve, cancel, claim and expiry all run inside a single transaction with SELECT ... FOR UPDATE.

## Error Handling
All errors use `{ "error": { "code": string, "message": string, "details": object } }`.
| Case | HTTP | Code |
|---|---|---|
| Validation failure | 422 | VALIDATION_ERROR |
| Not authenticated or inactive | 401 / 403 | UNAUTHORIZED / ACCOUNT_INACTIVE |
| Wrong role or not owner | 403 | FORBIDDEN |
| Not found | 404 | NOT_FOUND |
| Quantity exceeded | 409 | QUANTITY_EXCEEDED (details.remaining) |
| Already claimed | 409 | ALREADY_CLAIMED |
| Invalid state transition | 409 | INVALID_STATE |
| Duplicate active request | 409 | DUPLICATE_REQUEST |
| Listing expired | 409 | LISTING_EXPIRED |
