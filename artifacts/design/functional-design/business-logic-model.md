# Business Logic Model: food-rescue-platform

Locking order for any multi-row transaction: Listing, then DonationRequest, then DeliveryTask. This avoids deadlocks.

## W1. Registration and Approval (US-1, US-9)
1. Validate input; email must be unique.
2. Donor or NGO: create User with status PENDING. Volunteer: ACTIVE.
3. Admin approves (PENDING -> ACTIVE) or rejects (-> REJECTED); the user is notified.
4. Login succeeds only for ACTIVE users; a JWT carrying the role is returned.
5. Admin deactivation sets DEACTIVATED; every request re-checks status, so access ends immediately.

## W2. Create, Edit, Withdraw Listing (US-2)
1. Donor creates a listing; the service validates fields and times; status AVAILABLE.
2. Edit is allowed only while no request is APPROVED. Quantity cannot go below pending-plus-reserved logic: new total must be >= quantity_reserved.
3. Withdraw: lock listing; reject if any APPROVED request. Otherwise set WITHDRAWN and set PENDING requests to CLOSED with notifications.

## W3. Browse (US-4)
Query listings with status AVAILABLE, expiry_at > now, remaining > 0, filtered by category and expiry range. Include the expiring_soon flag (24 h threshold).

## W4. Submit Request (US-5, US-13)
1. NGO must be ACTIVE.
2. Lock listing. Reject if not AVAILABLE or expiry_at <= now.
3. Reject if the NGO already has a PENDING or APPROVED request on this listing.
4. Reject if quantity > remaining; the error carries the remaining amount.
5. Create PENDING request. Pending requests do not reserve quantity. Notify the donor.

## W5. Approve or Decline Request (US-3, US-13)
Approve:
1. Lock listing, then request. Request must be PENDING and belong to the donor's listing.
2. Listing must still be unexpired and AVAILABLE or have enough remaining; if quantity > remaining, return 409 with the remaining amount.
3. Donor supplies pickup_time within the pickup window and before expiry.
4. quantity_reserved += quantity. If remaining becomes 0, listing is FULLY_RESERVED.
5. Request -> APPROVED. If fulfilment is VOLUNTEER_DELIVERY, create DeliveryTask OPEN. Notify the NGO (and, for delivery, nothing else yet).
Decline: request -> DECLINED with optional reason; write history; notify the NGO. Quantity is unchanged.

## W6. Cancel Request
1. Lock listing, request, delivery task.
2. If the request was APPROVED, quantity_reserved -= quantity; a FULLY_RESERVED listing returns to AVAILABLE (if unexpired).
3. Request -> CANCELLED; DeliveryTask -> CANCELLED; write history; notify the other party and a claiming volunteer.
Closing (listing expired or withdrawn) follows the same release logic with final status CLOSED.

## W7. Delivery Claim and Progress (US-7, US-8, US-13)
- Board: tasks OPEN whose request is APPROVED, showing pickup address, drop-off address, pickup time and food details.
- Claim: lock task; if status is not OPEN return 409 "already claimed"; else set CLAIMED, volunteer_id, claimed_at; notify donor and NGO. Exactly one concurrent claimant wins.
- Release: only the owning volunteer, while CLAIMED; task -> OPEN, volunteer cleared, claimed_at cleared; notify donor and NGO.
- Picked Up: owning volunteer, from CLAIMED; set picked_up_at; notify donor and NGO.
- Delivered: owning volunteer, from PICKED_UP; set delivered_at; notify the NGO to confirm receipt.
- Any update by a non-owner is rejected with 403.

## W8. Confirm Receipt or Handover (US-6)
- Delivery: NGO may confirm only when the task is DELIVERED.
- Self-pickup: the donor confirms handover when the request is APPROVED and pickup_time has been reached.
- Effect: request -> COMPLETED, completed_at set; the reserved quantity stays consumed; write history; notify the other parties.

## W9. Expiry Job (US-13)
Runs in-process every 5 minutes (APScheduler):
1. Select listings with status AVAILABLE or FULLY_RESERVED and expiry_at <= now.
2. For each, in its own transaction: lock listing; set EXPIRED.
3. PENDING and APPROVED requests -> CLOSED; their tasks -> CANCELLED; write history; notify donor, NGO and any volunteer.
4. Already COMPLETED requests are untouched.
The job is idempotent, so re-running is safe.

## W10. History and Notifications (US-10, US-11, US-12)
- History rows are written on every terminal request state (see W5, W6, W8, W9).
- Donor and NGO see rows where they are the donor or NGO; a volunteer sees rows where they are the volunteer; Admin sees all. Filters: date range, final status, category.
- Notifications are created in the same transaction as the triggering event. The client polls every 30 s for the unread count and list; users mark items read individually or all at once.

## W11. Admin Dashboard (US-10)
Totals: completed donations, completed quantity, active listings (AVAILABLE or FULLY_RESERVED), open deliveries (OPEN or CLAIMED or PICKED_UP).
