# Functional Design Plan: marketplace-platform (single unit)

## Scope
Detailed business logic, domain entities, business rules and frontend components for the marketplace platform (FR-1 to FR-10, US-1 to US-15), building on the approved application architecture.

## Steps
- [ ] Analyze unit definition, story map and architecture
- [ ] Resolve the questions below
- [ ] Generate domain-entities.md
- [ ] Generate business-logic-model.md (state machines and flows)
- [ ] Generate business-rules.md (validation and authorization rules)
- [ ] Generate frontend-components.md (pages, state, API usage, styling approach)

## Questions

## Question 1
When a Client cancels a contract, what happens to the project and its open milestones?

A) Contract becomes cancelled, project returns to published, pending/in_progress milestones are left as they are

B) Contract becomes cancelled, project becomes closed, open milestones are marked cancelled

C) Contract becomes cancelled, project stays in_progress; no changes to milestones

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Contract becomes cancelled, project returns to published, pending/in_progress milestones are left as they are

## Question 2
How should a Client be allowed to mark a contract as completed?

A) Only when every milestone is completed

B) At any time, regardless of milestone state

C) Only when every milestone is completed and total paid equals the contract amount

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Only when every milestone is completed

## Question 3
How should payment amounts be validated against milestones?

A) Each payment must be greater than 0; total paid for a milestone may not exceed the milestone amount

B) Each payment must be greater than 0; total paid across the contract may not exceed the contract amount

C) Only greater than 0; no upper limit (record-only)

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Each payment must be greater than 0; total paid for a milestone may not exceed the milestone amount

## Question 4
After a deliverable is rejected, what can the Freelancer do?

A) Submit a new deliverable on the same milestone (old one stays as history)

B) Edit and resubmit the same deliverable

C) Nothing; the Client must reopen the milestone

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Submit a new deliverable on the same milestone (old one stays as history)

## Question 5
Which styling approach should the React frontend use?

A) Tailwind CSS with a small custom component kit

B) MUI (Material UI)

C) Ant Design

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Tailwind CSS with a small custom component kit
