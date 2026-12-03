# Functional Design Plan - backend (and frontend)

Scope: Detailed business logic, rules and entities for the two units (backend, frontend), building on the approved Application Architecture. Multi-unit layout: `design/backend/functional-design/` and `design/frontend/functional-design/`.

## Steps
- [ ] Answer the clarifying questions below
- [ ] Backend: business-logic-model.md
- [ ] Backend: business-rules.md
- [ ] Backend: domain-entities.md
- [ ] Frontend: business-logic-model.md, business-rules.md, domain-entities.md, frontend-components.md

## Questions

## Question 1
Which status transitions are allowed for staff?

A) Strictly forward-only: placed, picked_up, processing, ready, out_for_delivery, delivered (cancel only before processing)

B) Forward-only, but Admin may move an order to any status

C) Any status to any status for Staff and Admin

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Strictly forward-only: placed, picked_up, processing, ready, out_for_delivery, delivered (cancel only before processing)

## Question 2
How should payments behave against the order total?

A) Reject any payment that makes the paid amount exceed the total; no refunds

B) Allow overpayment and record it as credit

C) Allow Admin to record negative (refund) entries

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Reject any payment that makes the paid amount exceed the total; no refunds

## Question 3
Feedback eligibility and edits?

A) Customer may submit one feedback per own order, only after it is delivered; no edits

B) One feedback per order, editable by the customer

C) Allowed at any status after pickup

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Customer may submit one feedback per own order, only after it is delivered; no edits

## Question 4
Scheduling validation for pickup and delivery dates?

A) Pickup date must be today or later; delivery date must be on or after the pickup date; slots must be active

B) Same as A, plus delivery must be at least one day after pickup

C) No date validation beyond valid format

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Pickup date must be today or later; delivery date must be on or after the pickup date; slots must be active
