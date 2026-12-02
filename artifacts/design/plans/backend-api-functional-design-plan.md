# Functional Design Plan: backend-api

## Scope
Detailed business logic, domain entities and business rules for the backend-api unit (auth/users, areas/slots, vehicles, reservations, entry/exit sessions, fees/payments, violations, reports), based on `specs.md` and `app-architecture.md`.

## Steps
- [x] Step 1: Analyze unit context and story map
- [x] Step 2: Answer clarifying questions (below)
- [x] Step 3: Generate `domain-entities.md`
- [x] Step 4: Generate `business-rules.md`
- [x] Step 5: Generate `business-logic-model.md`

## Questions

## Question 1
How should the fee be computed when a vehicle exits?

A) Billed from actual entry time to exit time, ceil to hours, minimum 1 hour (Recommended)

B) Same as A, plus a grace period (e.g. first 10 minutes free)

C) Same as A, but reserved-slot sessions are billed from the reservation start

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Billed from actual entry time to exit time, ceil to hours, minimum 1 hour (Recommended)

## Question 2
What happens when a vehicle enters with a reservation?

A) Entry must use the reserved slot; reservation becomes completed (Recommended)

B) Entry may use any compatible slot; reservation becomes completed

C) Entry without a reservation is allowed only if the slot has no reservation overlapping the next 1 hour

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Entry must use the reserved slot; reservation becomes completed (Recommended)

## Question 3
When does an active reservation become expired?

A) When the entry has not occurred within 15 minutes after the start time (Recommended)

B) When the end of the reserved window passes without entry

C) Never automatically; staff cancel manually

D) Other (please describe after [Answer]: tag below)

[Answer]: A) When the entry has not occurred within 15 minutes after the start time (Recommended)

## Question 4
Can a vehicle exit while its fee is unpaid?

A) Yes. Exit is recorded, fee stays unpaid and visible until payment is recorded (Recommended)

B) No. Exit is blocked until payment is recorded

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Yes. Exit is recorded, fee stays unpaid and visible until payment is recorded (Recommended)

## Question 5
How should a vehicle's type be matched to a slot's type?

A) Exact match only (car to car slot, etc.) (Recommended)

B) Smaller vehicles may use larger slots (motorcycle in car slot, car in truck slot)

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Exact match only (car to car slot, etc.) (Recommended)

## Question 6
Should deleting areas, slots or vehicles be allowed once they have history?

A) Block deletion if referenced by sessions, reservations or violations; slots can be set out-of-service instead (Recommended)

B) Soft delete (mark inactive) and keep all history

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Block deletion if referenced by sessions, reservations or violations; slots can be set out-of-service instead (Recommended)
