# Business Logic Model: backend-api

Each flow runs in a single database transaction in its service.

## 1. Login
1. Find user by username; reject if missing, inactive or hash mismatch (401, generic message).
2. Issue JWT with user id and role; return token and user profile.

## 2. Create Reservation (ReservationService)
1. Load vehicle; if caller is customer, require vehicle.owner_id == caller.
2. Load slot; reject if out_of_service (BR-RES-3) or type mismatch (BR-RES-2).
3. Validate times (BR-RES-1).
4. Expire stale reservations (BR-RES-7).
5. Check slot overlap and vehicle overlap among active reservations (BR-RES-4/5); 409 on conflict.
6. Insert reservation with status active.

## 3. Expire Reservations
For every active reservation with now > start_time + 15 min and no linked session: set status expired. Called before reservation and slot reads and at entry.

## 4. Record Entry (ParkingService)
1. Expire stale reservations.
2. Load vehicle and slot; check type match and slot not out_of_service.
3. Reject if vehicle or slot has an active session (BR-ENT-2).
4. Find vehicle's active reservation covering now (start_time <= now <= end_time, within grace).
   - If found and reservation.slot_id != slot_id: 409 (BR-ENT-4).
   - If found and same slot: mark completed, link reservation_id.
5. If none found: reject if another vehicle's active reservation overlaps now on this slot (BR-ENT-5).
6. Create session (entry_time = now, recorded_by = staff); slot status occupied.

## 5. Record Exit
1. Load active session; reject if none.
2. exit_time = now; compute fee via BillingService.calculate_fee (flow 6).
3. Save fee_amount; payment_status = paid if fee is 0, else unpaid.
4. Slot status available.
5. Return session with fee and outstanding amount.

## 6. Calculate Fee (BillingService)
```
minutes = (exit_time - entry_time) in minutes
hours   = max(1, ceil(minutes / 60))
fee     = hours x rate(vehicle_type).hourly_rate
```
Examples at rate 2.00: 5 min = 2.00; 60 min = 2.00; 61 min = 4.00; 190 min = 8.00.

## 7. Record Session Payment
1. Load exited session with payment_status unpaid; else 409.
2. Require amount == fee_amount (BR-PAY-1).
3. Create Payment (method, paid_at = now, recorded_by); set session paid.

## 8. Violations
- Log: validate vehicle, create open violation.
- Pay: require open and amount == fine; create Payment; status paid.
- Waive: Admin only; open to waived.

## 9. Inventory and Deletion
- Create/update area and slot per BR-INV rules.
- Delete: check references in sessions, reservations, violations; 409 if any (BR-DEL).
- Set slot out_of_service: check BR-INV-3/4 first.

## 10. Customer Views
Customer listings of vehicles, reservations, sessions and violations are filtered by owner in the service layer. Unpaid fees = sessions with exit_time set and payment_status unpaid.

## 11. Reports
- Occupancy: per area, count slots by computed status (BR-REP-1).
- Range report: aggregate sessions, payments and violations per area for [from, to] (BR-REP-2).

## Story Coverage
Auth and users (FR-1), inventory (FR-2), vehicles (FR-3), reservations (FR-4), entry/exit (FR-5), fees and payments (FR-6), violations (FR-7), reports (FR-8) are each covered by the flows above.
