# Functional Design Plan: warranty-service-platform (single unit)

Inputs: specs.md, stories.md, unit-of-work.md, app-architecture.md.

## Steps
- [ ] 1. Collect answers to the questions below
- [ ] 2. Generate domain-entities.md (entities, fields, relationships, constraints)
- [ ] 3. Generate business-rules.md (warranty, lifecycle, access, validation)
- [ ] 4. Generate business-logic-model.md (flows per capability)
- [ ] 5. Generate frontend-components.md (pages, components, API usage, styling approach)

## Questions

## Question 1
How should warranty status be treated on the expiry day itself?

A) Active through the expiry date (inclusive); expired the day after

B) Expired on the expiry date

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Active through the expiry date (inclusive); expired the day after

## Question 2
When a product's warranty period is edited by Admin, what happens to existing service requests' in-warranty flag?

A) Unchanged; the flag is fixed at submission time

B) Recalculated against the new warranty period

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Unchanged; the flag is fixed at submission time

## Question 3
Can a customer create a service request for a product that already has an open (not Completed/Cancelled) request?

A) Yes, no restriction

B) No, block it with a validation error

C) Yes, but show a warning

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Yes, no restriction

## Question 4
Which lifecycle transitions are allowed, and may Admin reassign or reschedule after Scheduled?

A) Strict forward only: Submitted→Assigned→Scheduled→In Progress→Completed; reassign/reschedule allowed until In Progress; cancel allowed until In Progress

B) Same as A, but cancel allowed at any non-final state

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Strict forward only: Submitted→Assigned→Scheduled→In Progress→Completed; reassign/reschedule allowed until In Progress; cancel allowed until In Progress

## Question 5
Rules for deleting products and users that have service requests?

A) Block deletion if any service requests exist

B) Soft delete (mark inactive, keep history)

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Block deletion if any service requests exist

## Question 6
Can parts be added or edited after a request is Completed?

A) No, locked once Completed or Cancelled

B) Admin only may add or remove after completion

C) Other (please describe after [Answer]: tag below)

[Answer]: A) No, locked once Completed or Cancelled

## Question 7
Validation of the scheduled repair date/time?

A) Must be in the future and not before the request creation

B) Any date at or after request creation

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Must be in the future and not before the request creation

## Question 8
Serial number uniqueness?

A) Unique per product across the whole system

B) Unique per customer only

C) No uniqueness requirement

D) Other (please describe after [Answer]: tag below)

[Answer]: B) Unique per customer only

## Question 9
Frontend styling approach?

A) Tailwind CSS with a small custom component set

B) MUI (Material UI)

C) Ant Design

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Tailwind CSS with a small custom component set
