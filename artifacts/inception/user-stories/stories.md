# User Stories

Organized by persona. Acceptance criteria use Given/When/Then.

## Admin (Alex)

### US-1: Manage user accounts (FR-1)
**Persona**: Admin
As an Admin, I want to create and manage Attendant and Admin accounts so that staff have appropriate access.
- Given I am logged in as Admin, When I create a user with role Attendant, Then the user can log in with attendant permissions.
- Given a username already exists, When I create another with the same username, Then I see a validation error.
- Given I deactivate a user, When they try to log in, Then access is denied.

### US-2: Manage parking areas (FR-2)
**Persona**: Admin
As an Admin, I want to create, edit and delete parking areas so that the facility layout is accurate.
- Given I am Admin, When I submit an area with name, location and capacity, Then it appears in the area list.
- Given an area has occupied slots, When I try to delete it, Then deletion is refused with a clear message.

### US-3: Manage parking slots (FR-2)
**Persona**: Admin
As an Admin, I want to add and update slots with a vehicle type and status so that availability reflects reality.
- Given an area exists, When I add slot "A-01" for cars, Then it is listed as available.
- Given a slot is set out-of-service, When a reservation is attempted, Then it is rejected.
- Given a duplicate slot number in the same area, When I save, Then I see a validation error.

### US-4: Configure hourly rates (FR-6)
**Persona**: Admin
As an Admin, I want to set an hourly rate per vehicle type so that fees are computed correctly.
- Given I set the car rate to 5.00, When a car exits after 1h10m, Then the fee is 10.00.
- Given a non-positive rate, When I save, Then it is rejected.

### US-5: Waive violations (FR-7)
**Persona**: Admin
As an Admin, I want to waive a violation fine so that I can resolve disputed cases.
- Given an open violation, When I waive it, Then its status becomes waived and no payment is due.

### US-6: View occupancy and revenue reports (FR-8)
**Persona**: Admin
As an Admin, I want current occupancy and date-range reports so that I can monitor and plan.
- Given slots in various states, When I open the occupancy report, Then I see total, occupied, reserved, available and percentage per area.
- Given a date range, When I run the report, Then I see entries, exits, fee and fine revenue, and violation counts per area.

## Attendant (Sam)

### US-7: Register a vehicle for a customer (FR-3)
**Persona**: Attendant
As an Attendant, I want to register a vehicle on behalf of a customer so that walk-ins can park.
- Given a unique plate and valid type, When I register it for a customer, Then it is saved.
- Given a plate already registered, When I submit it, Then I see a duplicate error.

### US-8: Create and cancel reservations on behalf of customers (FR-4)
**Persona**: Attendant
As an Attendant, I want to create or cancel reservations for customers so that I can assist by phone or at the booth.
- Given a free slot and time window, When I reserve it, Then the reservation is active.
- Given an overlapping reservation on the slot, When I submit, Then it is rejected.
- Given an active reservation not yet started, When I cancel it, Then its status is cancelled.

### US-9: Record vehicle entry (FR-5)
**Persona**: Attendant
As an Attendant, I want to record a vehicle entering a slot so that occupancy is tracked.
- Given an available compatible slot, When I record entry, Then the slot becomes occupied with a timestamp.
- Given the vehicle already has an active entry, When I record another, Then it is rejected.
- Given a reservation for that slot and vehicle, When I record entry, Then the reservation is honored and marked completed.

### US-10: Record vehicle exit and fee (FR-5, FR-6)
**Persona**: Attendant
As an Attendant, I want to record an exit and see the computed fee so that I can charge accurately.
- Given a vehicle parked 2h05m at 5.00/h, When I record exit, Then the fee is 15.00 and the slot becomes available.
- Given a stay under one hour, When I record exit, Then the minimum one hour is charged.

### US-11: Record payments (FR-6)
**Persona**: Attendant
As an Attendant, I want to record a cash or card payment so that the exit is settled.
- Given an exit with a fee due, When I record payment with method and amount, Then the exit is marked paid.
- Given an unpaid exit, When I view records, Then the unpaid fee is clearly visible.

### US-12: Log and settle violations (FR-7)
**Persona**: Attendant
As an Attendant, I want to log violations and record fine payments so that rule breaches are enforced.
- Given a vehicle overstaying, When I log a violation with type, notes and fine, Then it is saved as open.
- Given an open violation, When I record the fine payment, Then its status becomes paid.

### US-13: View current occupancy (FR-8)
**Persona**: Attendant
As an Attendant, I want to view current occupancy so that I can direct drivers to free areas.
- Given I am logged in as Attendant, When I open the occupancy view, Then I see live counts per area in read-only form.

## Customer (Casey)

### US-14: Register and log in (FR-1)
**Persona**: Customer
As a Customer, I want to self-register and log in so that I can use the system.
- Given valid details, When I register, Then I get a Customer account and can log in.
- Given invalid credentials, When I log in, Then I see an error and no access.

### US-15: Manage my vehicles (FR-3)
**Persona**: Customer
As a Customer, I want to add and edit my own vehicles so that I can use them for reservations.
- Given a unique plate, When I add a vehicle, Then it appears in my list.
- Given another customer's vehicle, When I try to access it, Then access is denied.

### US-16: Reserve a slot (FR-4)
**Persona**: Customer
As a Customer, I want to reserve a specific slot for a time window so that parking is guaranteed.
- Given an available compatible slot, When I reserve it for my vehicle, Then I see an active reservation.
- Given a conflicting reservation, When I submit, Then I see a conflict message.
- Given an active reservation before its start, When I cancel it, Then it becomes cancelled.

### US-17: View my history, fees and violations (FR-5, FR-6, FR-7)
**Persona**: Customer
As a Customer, I want to see my parking history, fees and violations so that I know what I owe.
- Given past stays, When I open history, Then I see entries, exits, fees and payment status.
- Given violations on my vehicles, When I open violations, Then I see only mine with status and amount.

## Coverage Map
| FR | Stories |
|---|---|
| FR-1 | US-1, US-14 |
| FR-2 | US-2, US-3 |
| FR-3 | US-7, US-15 |
| FR-4 | US-8, US-16 |
| FR-5 | US-9, US-10, US-17 |
| FR-6 | US-4, US-10, US-11, US-17 |
| FR-7 | US-5, US-12, US-17 |
| FR-8 | US-6, US-13 |
