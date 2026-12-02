# Business Rules: backend-api

## Authentication and Access (FR-1)
- BR-AUTH-1: Usernames are unique. Passwords are min 8 chars and stored hashed.
- BR-AUTH-2: Public registration always creates role `customer`. Only Admin creates attendant/admin accounts.
- BR-AUTH-3: Inactive users cannot log in.
- BR-AUTH-4: Role checks are enforced in routers; customer ownership checks are enforced in services (a customer only sees and changes own vehicles, reservations, sessions, violations, fees).

## Inventory (FR-2)
- BR-INV-1: Slot numbers are unique within an area. Area names are unique.
- BR-INV-2: Number of slots in an area cannot exceed its capacity.
- BR-INV-3: A slot with an active session cannot be set out_of_service.
- BR-INV-4: Setting a slot out_of_service is rejected if it has future active reservations (they must be cancelled first).

## Vehicles (FR-3)
- BR-VEH-1: Plate numbers are normalized (trim, upper-case, spaces removed) and unique.
- BR-VEH-2: A customer registers vehicles only for themselves; staff choose the owner.

## Reservations (FR-4)
- BR-RES-1: start_time must be in the future (or now) and end_time after start_time.
- BR-RES-2: The vehicle type must exactly match the slot type.
- BR-RES-3: The slot must not be out_of_service.
- BR-RES-4: No overlap with another active reservation on the same slot. Overlap means new.start < existing.end and new.end > existing.start.
- BR-RES-5: A vehicle cannot hold two overlapping active reservations.
- BR-RES-6: Cancel is allowed only while status is active and before start_time. Customers cancel own only.
- BR-RES-7: An active reservation becomes expired when entry has not occurred within 15 minutes after start_time. Expiry is evaluated lazily whenever reservations, slots, or entries are queried, and on entry.

## Entry and Exit (FR-5)
- BR-ENT-1: The vehicle type must exactly match the slot type.
- BR-ENT-2: A vehicle can have only one active session; a slot can have only one active session.
- BR-ENT-3: The slot must not be out_of_service.
- BR-ENT-4: If the vehicle has an active reservation whose window (start_time to start_time+15 min grace, through end_time) includes now, entry must use the reserved slot; entering a different slot is rejected. The reservation becomes completed and is linked to the session.
- BR-ENT-5: A slot with an active reservation overlapping now belonging to a different vehicle cannot be entered by another vehicle.
- BR-ENT-6: Entry without any reservation is allowed on an available slot not blocked by BR-ENT-5. Staff may log a no_reservation violation separately.
- BR-ENT-7: Entry sets slot status to occupied; exit sets it to available. Both occur in one transaction.
- BR-EXT-1: Exit applies only to active sessions. exit_time must be after entry_time.
- BR-EXT-2: Exit is allowed even if the fee is unpaid. The session is saved with payment_status unpaid and remains visible until payment is recorded.

## Fees and Payments (FR-6)
- BR-FEE-1: fee = max(1, ceil(minutes / 60)) x hourly_rate of the vehicle type, from actual entry_time to exit_time. No grace period, no reservation-start billing.
- BR-FEE-2: The rate in effect at exit is used and the amount is stored on the session (later rate changes do not alter it).
- BR-FEE-3: Rates are set only by Admin, one per vehicle type, >= 0. Exit fails with a clear error if no rate exists for the type.
- BR-PAY-1: Payment amount must equal the outstanding fee exactly (no partial payments). Payment is recorded only on an exited session that is unpaid.
- BR-PAY-2: Recording a payment sets the session payment_status to paid. A zero fee session is auto-marked paid.
- BR-PAY-3: Payments are immutable once recorded.

## Violations (FR-7)
- BR-VIO-1: Violations are logged by attendant or admin against an existing vehicle with fine_amount >= 0.
- BR-VIO-2: Status transitions: open to paid (via payment equal to fine), open to waived (Admin only). Paid and waived are final.
- BR-VIO-3: Customers see only violations for their own vehicles.

## Deletion (BR-DEL)
- BR-DEL-1: An area, slot or vehicle referenced by any session, reservation or violation cannot be deleted (409 conflict). Slots may be set out_of_service instead.
- BR-DEL-2: An area with slots cannot be deleted until its slots are removed.
- BR-DEL-3: Users are deactivated, not deleted.

## Reports (FR-8)
- BR-REP-1: Occupancy per area counts slots: total, occupied (active session), reserved (active reservation covering now, no active session), out_of_service, available = total - occupied - reserved - out_of_service. occupancy_pct = (occupied + reserved) / (total - out_of_service) x 100 (0 if denominator 0).
- BR-REP-2: Date-range report per area: entries (entry_time in range), exits (exit_time in range), fee revenue (payments for sessions paid in range), fine revenue (payments for violations paid in range), violations logged in range.
- BR-REP-3: Admin and Attendant only.

## Validation and Errors
- 400/422 for invalid input, 401 unauthenticated, 403 role or ownership denied, 404 not found, 409 conflicts (overlap, duplicate active entry, deletion blocked).
