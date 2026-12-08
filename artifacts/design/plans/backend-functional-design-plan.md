# Functional Design Plan: backend

## Scope
Detailed business logic, domain entities and business rules for the Backend API unit (stories US-01 to US-10). Technology-agnostic. Follows the approved app architecture.

## Steps
- [ ] Analyse unit context and stories
- [ ] Answer clarifying questions below
- [ ] Generate `backend/functional-design/domain-entities.md`
- [ ] Generate `backend/functional-design/business-rules.md`
- [ ] Generate `backend/functional-design/business-logic-model.md`

## Questions

## Question 1
Which order status transitions should be allowed? (Cancelled is always allowed only while Placed for customers; Staff may cancel while the order is open.)

A) Strict forward-only: Placed > Picked Up > In Process > Ready > Out for Delivery > Delivered (no skipping, no going back), plus Cancelled from any open status

B) Forward-only but staff may skip steps ahead; never go backward from Delivered or Cancelled

C) Staff may set any status except changing out of Delivered or Cancelled

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Strict forward-only: Placed > Picked Up > In Process > Ready > Out for Delivery > Delivered (no skipping, no going back), plus Cancelled from any open status

## Question 2
How should the time slots be defined?

A) Fixed list of windows (Morning 8-12, Afternoon 12-4, Evening 4-8), date must not be in the past

B) Free-text window (e.g. "10:00-12:00"), date must not be in the past

C) Admin-configurable slot list

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Fixed list of windows (Morning 8-12, Afternoon 12-4, Evening 4-8), date must not be in the past

## Question 3
How should overpayment and payments on cancelled orders be handled?

A) Allow payments above the total (state shows Paid); reject payments on Cancelled orders

B) Reject any payment that would exceed the remaining balance; reject payments on Cancelled orders

C) Allow everything, no extra checks

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Allow payments above the total (state shows Paid); reject payments on Cancelled orders

## Question 4
When a delivery task is completed by a partner, and staff separately set the order status, how should they interact?

A) Task completion sets order status only if it moves the order forward (pickup > Picked Up; delivery > Delivered); otherwise return 409

B) Task completion always sets the status regardless of the current one

C) Delivery completion allowed only when order status is Out for Delivery; pickup only when Placed

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Task completion sets order status only if it moves the order forward (pickup > Picked Up; delivery > Delivered); otherwise return 409

## Question 5
Rules for deactivating a service or user that is in use, and for the first admin account?

A) Soft-deactivate only (never delete); seed one default admin from environment/config at startup; an admin cannot deactivate themselves

B) Soft-deactivate only; no seed admin, create via a script

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Soft-deactivate only (never delete); seed one default admin from environment/config at startup; an admin cannot deactivate themselves
