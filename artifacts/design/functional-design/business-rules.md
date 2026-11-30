# Business Rules: warranty-service-platform

## BR-W Warranty
- BR-W1: warrantyExpiry = purchaseDate + warrantyMonths (calendar months; if the target month is shorter, use its last day).
- BR-W2: Active through the expiry date inclusive; Expired the day after. State is ACTIVE when today <= expiry.
- BR-W3: daysRemaining = max(0, expiry - today) in days; 0 when expired.
- BR-W4: isInWarranty(at) is true when at's date <= expiry (and >= purchaseDate).
- BR-W5: inWarranty on a ServiceRequest is set once at submission and never changes, even if Admin later edits the warranty period.
- BR-W6: Only Admin may change warrantyMonths (PUT warranty); expiry is recomputed and stored.
- BR-W7: warrantyMonths 0 means no warranty: expiry equals the purchase date, so the product is Active only on the purchase date and Expired from the next day.

## BR-P Products
- BR-P1: A customer may register products only for themselves; owner is the caller.
- BR-P2: purchaseDate cannot be in the future.
- BR-P3: Serial number is unique per customer (trimmed, case-insensitive). Different customers may use the same serial. Violation: 409 with code DUPLICATE_SERIAL.
- BR-P4: Customer may edit and view only own products; Admin may do all. Customer edits cannot change warrantyMonths after registration (Admin only); at registration the customer supplies it.
- BR-P5: Deleting a product is blocked (409, code HAS_SERVICE_REQUESTS) if any service request exists for it. Allowed for owner or Admin otherwise.

## BR-U Users
- BR-U1: Self-registration creates CUSTOMER only. Email unique, case-insensitive. Password min 8 chars.
- BR-U2: Admin creates technician accounts and changes roles. Admin cannot demote themselves if they are the last Admin.
- BR-U3: A user with any service request (as customer or assigned technician) cannot be deleted (409); role change away from TECHNICIAN is blocked while the user has non-final assigned requests.
- BR-U4: Admin accounts are seeded at startup if none exist.

## BR-S Service Requests
- BR-S1: Only the product owner submits a request. No limit on concurrent open requests per product.
- BR-S2: Initial status SUBMITTED; a StatusHistory entry is written (from null).
- BR-S3: Allowed transitions (strict forward only):
  - SUBMITTED -> ASSIGNED (Admin: assign technician)
  - ASSIGNED -> SCHEDULED (Admin: set repair date/time)
  - SCHEDULED -> IN_PROGRESS (assigned Technician: start)
  - IN_PROGRESS -> COMPLETED (assigned Technician or Admin: complete)
  - SUBMITTED / ASSIGNED / SCHEDULED -> CANCELLED (owner Customer or Admin)
  - Any other transition: 409 INVALID_TRANSITION.
- BR-S4: Reassign (change technician) allowed in ASSIGNED and SCHEDULED; status stays and, if SCHEDULED, schedule is kept. Reschedule allowed in SCHEDULED. Neither is allowed once IN_PROGRESS or final.
- BR-S5: Schedule validation: scheduledAt must be in the future (strictly after now) and not before the request's createdAt. Violation: 400 with field error on scheduledAt.
- BR-S6: Scheduling requires a technician already assigned.
- BR-S7: Assign target must be a user with role TECHNICIAN.
- BR-S8: COMPLETED and CANCELLED are final; nothing on the request may change afterwards.
- BR-S9: Every status change writes a StatusHistory row in the same transaction, with actor and timestamp.
- BR-S10: Complete may carry an optional completionSummary and sets completedAt.

## BR-R Parts and Notes
- BR-R1: The assigned Technician or Admin may add parts and notes in any non-final status once a technician is assigned (ASSIGNED, SCHEDULED, IN_PROGRESS).
- BR-R2: Parts and notes are locked once the request is COMPLETED or CANCELLED (409 REQUEST_LOCKED), for everyone including Admin.
- BR-R3: Only Admin may remove a part, and only while the request is not final.
- BR-R4: quantity >= 1 integer; unitCost >= 0; partName required.
- BR-R5: Notes are append-only (no edit/delete).

## BR-A Access Control
- BR-A1: Customer sees only own products, requests, history. Technician sees only requests assigned to them (and the related product basics). Admin sees all.
- BR-A2: Unauthorized access to another customer's record returns 404 (avoid leaking existence) for Customers; role-forbidden actions return 403.
- BR-A3: Request list filters (technician, date range) are Admin-only; the status filter is available to all roles within their own scope.

## BR-H History
- BR-H1: History is derived on read: for each request, the chronological entries are submission, each status change, assignment/schedule details, parts added, notes added.
- BR-H2: Order by timestamp ascending within a request; requests ordered newest first.

## Validation Summary
| Field | Rule |
|---|---|
| email | valid format, max 150 |
| password | 8-72 chars |
| issueDescription | 10-2000 chars |
| priority | one of enum |
| warrantyMonths | integer 0-120 |
| quantity | integer 1-10000 |
| note text | 1-2000 chars |
