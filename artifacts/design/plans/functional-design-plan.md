# Functional Design Plan — crm-app (single unit)

## Scope
Detailed business logic, rules and domain entities for the CRM (FR-1 to FR-9), building on the approved Application Architecture and code map. Includes frontend components.

## Steps
- [ ] 1. Analyze unit context (specs, unit-of-work, app architecture)
- [ ] 2. Answer clarifying questions (below)
- [ ] 3. Generate `functional-design/domain-entities.md`
- [ ] 4. Generate `functional-design/business-rules.md`
- [ ] 5. Generate `functional-design/business-logic-model.md`
- [ ] 6. Generate `functional-design/frontend-components.md`

## Questions

## Question 1
When a lead is moved to a stage flagged Won or Lost, what should happen to the lead's status?

A) Status automatically becomes 'won' or 'lost'; moving it back to a non-final stage reopens it as 'open' (Recommended)

B) Status becomes 'won' or 'lost' and the lead is locked from further stage moves

C) Status is changed separately from the stage by the user

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Status automatically becomes 'won' or 'lost'; moving it back to a non-final stage reopens it as 'open' (Recommended)

## Question 2
When a lead is converted to a customer, what should happen?

A) A customer is created from the lead's details, the lead is linked to it with status 'converted', and the lead's reminders and interactions stay on the lead (Recommended)

B) Same as A, but the lead's reminders and interactions are also linked to the new customer

C) Conversion is allowed only for leads in a Won stage

D) Other (please describe after [Answer]: tag below)

[Answer]: A) A customer is created from the lead's details, the lead is linked to it with status 'converted', and the lead's reminders and interactions stay on the lead (Recommended)

## Question 3
How should deletion and deactivation behave for owners and records?

A) No hard deletes of customers or leads; deactivated users cannot log in, and their records stay assigned until an Admin reassigns them (Recommended)

B) Admin can hard delete customers and leads

C) Deactivating a user automatically reassigns their records to the deactivating Admin

D) Other (please describe after [Answer]: tag below)

[Answer]: A) No hard deletes of customers or leads; deactivated users cannot log in, and their records stay assigned until an Admin reassigns them (Recommended)

## Question 4
How should the 'conversion rate' report metric be calculated?

A) Leads won / (leads won + leads lost) among leads closed in the date range

B) Leads won / leads created in the date range (Recommended)

C) Leads converted to customers / leads created in the date range

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Leads won / (leads won + leads lost) among leads closed in the date range


## Completion
All steps 1-6 completed; artifacts written under `design/functional-design/`.
