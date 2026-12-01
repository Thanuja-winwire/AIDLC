# Business Logic Model — parking-management-app

## 1. Authentication (FR-1, US-14, US-18, US-19)
- Register (customers only): validate email/password strength, create User role=CUSTOMER.
- Login: lookup by email; if locked_until in future -> reject (generic message). Verify hash; on failure increment failed_login_count, lock for 15 min after 5 failures (plus IP rate limit); on success reset counter and issue JWT (sub, role, exp 60 min).
- Every request: decode JWT, load active user, check role against endpoint's allowed roles; Customers also restricted to their own data.
- Admin creates Attendant/Admin accounts; admin seeded at first start from environment configuration.

## 2. Areas and slots (FR-2, FR-3, US-1, US-2, US-13)
- Area CRUD (Admin). Deactivate instead of delete if it has history.
- Slot CRUD (Admin); slot count in an area cannot exceed capacity.
- Availability view: per area, count slots by status and by vehicle type; list available slots filtered by vehicle type.

## 3. Vehicles (FR-4, US-9, US-15)
- Customer registers vehicle: normalize plate, enforce uniqueness, owner = self.
- Attendant registers walk-in: owner null, is_walk_in true; an existing plate is reused.

## 4. Reservations (FR-5, US-10, US-16, US-20)
Create(customer, vehicle, slot, start, end):
1. Validate start < end, start >= now, max duration 24h, vehicle owned by customer, slot type matches vehicle type, slot not OUT_OF_SERVICE.
2. In one transaction lock the slot row and check no ACTIVE reservation overlaps [start,end) and no ACTIVE ParkingRecord conflicts with the window when start is now.
3. Insert ACTIVE reservation; audit.
Cancel: owner (or Admin/Attendant) while ACTIVE and not yet fulfilled -> CANCELLED.
Expiry: on read and via periodic sweep, ACTIVE reservations with end_time < now and no record -> EXPIRED. A grace period of 30 min after start applies before a no-show slot is released.
Reserved status: a slot is shown RESERVED while an ACTIVE reservation window includes now (or starts within 30 min) and it is not occupied.

## 5. Entry (FR-6, US-8)
Input: plate, vehicle type (if new), optional slot_id, optional reservation_id. In one transaction:
1. Find or create vehicle. Reject if vehicle has an ACTIVE record.
2. If reservation given (or an ACTIVE reservation for this vehicle covers now, allowing 30 min early arrival), use its slot; mark reservation FULFILLED.
3. Else choose requested slot, or auto-suggest first AVAILABLE matching slot; slot must be AVAILABLE and not reserved by someone else for the window.
4. Create ParkingRecord(entry_time=now), slot -> OCCUPIED, audit "ENTRY".

## 6. Fee calculation (FR-7, US-4, US-11)
Pure function fee(tariff, entry, exit):
- duration = exit - entry; hours = ceil(duration / 1h), minimum 1 hour.
- Split into 24-hour periods: full_days = hours // 24, rem_hours = hours % 24.
- period_fee(h) = 0 if h==0; else min(first_hour_rate + (h-1)*additional_hour_rate, daily_max).
- fee = full_days * daily_max + period_fee(rem_hours).
Tariff used is the ACTIVE tariff for the vehicle type at exit.

## 7. Exit and payment (FR-6, FR-8, US-11, US-12)
Exit(record): in one transaction
1. Record must be ACTIVE. exit_time = now; fee computed and stored.
2. Balance = fee - amount_paid. Payments may be recorded at exit (cash/card/other).
3. If balance > 0 and not fully paid, the attendant must explicitly confirm "record outstanding balance"; exit then completes with the balance retained as unpaid (visible to customer and in reports). Otherwise exit completes.
4. Record -> COMPLETED, slot -> AVAILABLE (or RESERVED if a reservation window is current), audit "EXIT".
Payment: amount > 0, cannot exceed outstanding balance; may be added after exit for COMPLETED records with balance; audit "PAYMENT".

## 8. Violations (FR-9, US-6, US-12, US-17)
- Attendant/Admin create violation with type, notes, fine, vehicle, optional record.
- Admin can set status OPEN -> PAID or WAIVED (waiver requires note); Attendant can mark OPEN -> PAID on payment. PAID/WAIVED are final.
- Customer sees violations on own vehicles only. Audit on every change.

## 9. Reports (FR-10, US-5) and UI approach
- Occupancy now: per area occupied/reserved/available/out-of-service counts and percentage.
- Occupancy over range: per day, peak and average occupied slots derived from record entry/exit intervals.
- Revenue: sum of payments by day/area/method; outstanding balances.
- Counts: entries and exits per day. Violations: count and fine totals by type and status.
- CSV export for each; Admin only.
- Frontend styling: React with Tailwind CSS and a role-based layout (sidebar nav, cards, tables, status badges, designed empty/loading/error states), per the Enterprise UI Baseline.

## 10. Audit (FR-11, US-7)
Service-level helper writes AuditLog for: entry, exit, payment, violation create/status change, tariff change, user create/deactivate, reservation cancel. Admin can filter by actor, action, date.
