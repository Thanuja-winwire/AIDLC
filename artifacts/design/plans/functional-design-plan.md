# Functional Design Plan: food-rescue-platform

## Scope
Single unit (flat paths). Detailed business logic, domain entities, business rules and frontend components for all 13 stories (US-1 to US-13), building on the approved application architecture.

## Steps
- [ ] 1. Analyze unit definition, story map and architecture
- [ ] 2. Collect answers to the questions below
- [ ] 3. Generate domain-entities.md (entities, fields, relationships, state enums)
- [ ] 4. Generate business-logic-model.md (workflows, state machines, algorithms)
- [ ] 5. Generate business-rules.md (validation, constraints, policies, errors)
- [ ] 6. Generate frontend-components.md (pages, state, API points, styling approach)

## Questions

## Question 1
How should a listing's quantity be reserved when a request is approved but the donation is later cancelled or the request is not completed?

A) Quantity returns to the listing automatically if the request is cancelled/declined/closed (Recommended)

B) Quantity is never returned once approved

C) Donor decides manually whether to return it

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Quantity returns to the listing automatically if the request is cancelled/declined/closed (Recommended)

## Question 2
Can an NGO submit multiple pending requests against the same listing?

A) No, one active request per NGO per listing (Recommended)

B) Yes, with the total capped by remaining quantity

C) Yes, unlimited

D) Other (please describe after [Answer]: tag below)

[Answer]: A) No, one active request per NGO per listing (Recommended)

## Question 3
How should the pickup time be agreed?

A) Donor picks a time inside their pickup window when approving (Recommended)

B) NGO proposes a time, donor confirms

C) Fixed to the start of the pickup window

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Donor picks a time inside their pickup window when approving (Recommended)

## Question 4
What happens if a claimed delivery is not picked up in time?

A) Volunteer can release the claim, returning the task to open (Recommended)

B) Admin must manually reassign

C) Task auto-releases after the pickup time passes

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Volunteer can release the claim, returning the task to open (Recommended)

## Question 5
When is a request considered Completed for history purposes?

A) When the NGO confirms receipt (delivery) or the donor confirms handover (self-pickup) (Recommended)

B) When the volunteer marks Delivered

C) When the pickup time passes

D) Other (please describe after [Answer]: tag below)

[Answer]: A) When the NGO confirms receipt (delivery) or the donor confirms handover (self-pickup) (Recommended)

## Question 6
What is the "expiring soon" threshold?

A) 24 hours before expiry, fixed (Recommended)

B) 6 hours before expiry

C) Configurable per listing

D) Other (please describe after [Answer]: tag below)

[Answer]: A) 24 hours before expiry, fixed (Recommended)

## Question 7
Which styling approach should the frontend use?

A) Tailwind CSS with a small custom component kit (Recommended)

B) MUI component library

C) Ant Design

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Tailwind CSS with a small custom component kit (Recommended)
