# User Stories — Parking Management System

Grouped by persona. Each story references functional requirements (FR) from specs.md.

## Admin

### US-1: Manage parking areas (FR-2)
As an Admin, I want to create, edit, and deactivate parking areas so that the lot structure reflects reality.
- Given I am logged in as Admin, when I submit a new area with name, location, supported vehicle types and capacity, then the area is created and listed.
- Given an area has occupied slots, when I try to deactivate it, then the system refuses with a clear message.
- Given I am not an Admin, when I call the area management endpoints, then access is denied.

### US-2: Manage slots (FR-3)
As an Admin, I want to create, edit, and set slots out-of-service so that availability is accurate.
- Given an area exists, when I add a slot with number and type, then it is created as available.
- Given a slot number already exists in the area, when I add it again, then validation fails.
- Given a slot is occupied or reserved, when I mark it out-of-service, then the system rejects the change.

### US-3: Manage users and attendants (FR-1)
As an Admin, I want to create and deactivate Attendant accounts so that only authorized staff operate the lot.
- Given I provide a valid email and temporary password, when I create an Attendant, then the account can log in with the Attendant role.
- Given an account is deactivated, when its owner tries to log in, then access is denied.

### US-4: Configure fee tariffs (FR-7)
As an Admin, I want to set first-hour, additional-hour, and daily-max rates per vehicle type so that fees are computed correctly.
- Given valid positive rates, when I save a tariff for a vehicle type, then it is used for subsequent exits.
- Given the daily max is lower than the first-hour rate, when I save, then validation fails.
- Given a tariff change, when it is saved, then an audit entry records who changed it and when.

### US-5: Manage violations and fines (FR-9)
As an Admin, I want to review, waive, or mark violations as paid so that disputes are resolved.
- Given an open violation, when I waive it with a reason, then its status becomes waived.
- Given a violation is paid or waived, when I try to change it again, then the system rejects it.

### US-6: View occupancy and revenue reports (FR-10)
As an Admin, I want occupancy, revenue, entries/exits and violations reports so that I can monitor operations.
- Given a date range and optional area, when I run the occupancy report, then I see current and historical occupancy per area.
- Given a report is displayed, when I export it, then I receive a CSV with the same data.
- Given I am not an Admin, when I request a report, then access is denied.

### US-7: Review audit log (FR-11)
As an Admin, I want to view an audit log of key actions so that I can trace changes.
- Given entries, exits, payments, violation changes, or tariff changes occur, when I open the audit log, then each shows user, action, and timestamp.
- Given the log is displayed, then I can filter by user, action type, and date.

## Attendant

### US-8: Record vehicle entry (FR-4, FR-6)
As an Attendant, I want to record a vehicle entering and assign a slot so that occupancy is tracked.
- Given an available slot compatible with the vehicle type, when I record entry with plate and slot, then a parking record starts and the slot becomes occupied.
- Given the plate is unregistered, when I record entry, then I can register it as a walk-in vehicle.
- Given the vehicle already has an open parking record, when I record entry, then the system rejects it.

### US-9: Honor reservations at entry (FR-5, FR-6)
As an Attendant, I want to find a customer's reservation by plate so that I can admit them to their reserved slot.
- Given an active reservation for the plate within its window, when I record entry, then the record links to the reservation and it becomes fulfilled.
- Given a reservation is outside its window or cancelled, when I search, then it is not offered for entry.

### US-10: Record vehicle exit and compute fee (FR-6, FR-7)
As an Attendant, I want the fee calculated automatically at exit so that charging is consistent.
- Given an open parking record, when I record exit, then the duration is rounded up to the next hour and the tiered fee is computed with the daily max applied.
- Given the exit is recorded, then the slot becomes available.

### US-11: Record payments (FR-8)
As an Attendant, I want to record a payment against a parking record so that balances are settled.
- Given a computed fee, when I record a payment with method, amount, and reference, then the balance updates.
- Given a balance remains, when I complete the exit, then it is recorded as an outstanding balance.
- Given the payment amount is not positive, then validation fails.

### US-12: Issue violations (FR-9)
As an Attendant, I want to issue a violation against a vehicle so that infractions are recorded.
- Given a registered vehicle, when I submit violation type, notes, and fine amount, then an open violation is created.
- Given the violation is created, then an audit entry is recorded.

### US-13: View live slot availability (FR-3)
As an Attendant, I want a real-time view of slots by area so that I can assign slots quickly.
- Given an area, when I open the availability view, then slots are shown with status available, occupied, reserved, or out-of-service.
- Given a slot status changes, when I refresh, then the view reflects it.

## Customer

### US-14: Register and log in (FR-1)
As a Customer, I want to self-register and log in so that I can use the system.
- Given a unique email and a valid password, when I register, then a Customer account is created.
- Given valid credentials, when I log in, then I receive a session token with expiry and see customer navigation.
- Given an email already exists, when I register, then registration fails with a safe message.

### US-15: Manage my vehicles (FR-4)
As a Customer, I want to register and edit my vehicles so that I can reserve and park.
- Given a unique plate, type, make, and model, when I add a vehicle, then it is saved to my account.
- Given a plate already exists, when I add it, then validation fails.
- Given another customer's vehicle, when I try to access it, then access is denied.

### US-16: Reserve and cancel a slot (FR-5)
As a Customer, I want to reserve a slot for a time window and cancel it so that I can plan ahead.
- Given an available compatible slot for a window, when I reserve, then the reservation is active and the slot is held for that window.
- Given an overlapping reservation exists, when I reserve the same slot, then it is rejected.
- Given an active reservation, when I cancel, then its status becomes cancelled and the slot is released.

### US-17: View history, fees, payments, and violations (FR-6, FR-8, FR-9)
As a Customer, I want to see my parking history, fees, payments, and violations so that I know what I owe.
- Given I have parking records, when I open history, then I see only my own records with fee and payment status.
- Given I have violations, when I open them, then I see their type, fine, and status.

## Security and Non-Functional

### US-18: Login rate limiting and secure sessions (FR-1, NFR)
As a system owner, I want login attempts rate limited and tokens to expire so that accounts resist brute force.
- Given repeated failed logins from one source, when the limit is exceeded, then further attempts are temporarily rejected.
- Given a token has expired, when it is used, then the request is rejected as unauthorized.
- Given a login fails, then the error message does not reveal whether the email exists.

### US-19: Enforce role-based authorization (FR-1, NFR)
As a system owner, I want every endpoint to enforce roles server-side so that users only access what their role permits.
- Given a Customer, when they call an Admin or Attendant endpoint, then the response is 403.
- Given no token, when a protected endpoint is called, then the response is 401.

### US-20: Prevent double-booking and double-occupancy (FR-5, FR-6, NFR)
As a system owner, I want slot state changes to be transactional so that a slot is never double-booked or double-occupied.
- Given two simultaneous requests for the same slot and window, when both are processed, then only one succeeds.
- Given a failed entry, when the transaction rolls back, then the slot state is unchanged.

## Persona and FR Mapping

| Persona | Stories |
|---|---|
| Admin | US-1 to US-7 |
| Attendant | US-8 to US-13 |
| Customer | US-14 to US-17 |
| System/Security | US-18 to US-20 |

| FR | Stories |
|---|---|
| FR-1 | US-3, US-14, US-18, US-19 |
| FR-2 | US-1 |
| FR-3 | US-2, US-13 |
| FR-4 | US-8, US-15 |
| FR-5 | US-9, US-16, US-20 |
| FR-6 | US-8, US-9, US-10, US-17, US-20 |
| FR-7 | US-4, US-10 |
| FR-8 | US-11, US-17 |
| FR-9 | US-5, US-12, US-17 |
| FR-10 | US-6 |
| FR-11 | US-7 |
