# Functional Design Plan — expense-tracker (single unit)

Scope: business logic, domain entities, business rules and frontend components for US-1 to US-6 (FR-1 to FR-8), building on the approved application architecture.

## Steps
- [ ] Step 1: Analyze unit context (unit definition, story map, architecture)
- [ ] Step 2: Collect answers to the questions below
- [ ] Step 3: Generate `functional-design/domain-entities.md`
- [ ] Step 4: Generate `functional-design/business-rules.md`
- [ ] Step 5: Generate `functional-design/business-logic-model.md`
- [ ] Step 6: Generate `functional-design/frontend-components.md`

## Questions

## Question 1
How should the expense amount be stored and validated?

A) Integer minor units (cents), max 2 decimal places on input, upper limit 1,000,000,000

B) Decimal with 2 places, no upper limit

C) Floating point number

D) Other (please describe after [Answer]: tag below)

[Answer]: B) Decimal with 2 places, no upper limit

## Question 2
Which currency should the app use?

A) Single fixed currency (USD, symbol "$")

B) Single fixed currency, configurable in one place (default USD)

C) Per-user selectable currency

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Single fixed currency (USD, symbol "$")

## Question 3
Should expense dates in the future be allowed?

A) Yes, any date is allowed

B) No, dates after today are rejected

C) Allowed, but at most 1 day ahead (time-zone tolerance)

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Yes, any date is allowed

## Question 4
What are the password rules at registration?

A) Minimum 8 characters, no other composition rules

B) Minimum 8 characters with at least one letter and one number

C) Minimum 12 characters

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Minimum 8 characters, no other composition rules

## Question 5
How should the transaction history be paged?

A) Page-based, 10 per page

B) Page-based, 20 per page, with a page-size limit of 100 on the API

C) Load all, no paging

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Page-based, 10 per page

## Question 6
Which "month" boundary should summaries use?

A) Calendar month based on the stored expense date (no time zone, date only)

B) Calendar month based on the user's time zone

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Calendar month based on the stored expense date (no time zone, date only)

## Question 7
How should the monthly bar chart and summary cover time?

A) All months that have expenses

B) Last 12 months, including months with zero totals

C) Selectable year, 12 months with zeros filled in

D) Other (please describe after [Answer]: tag below)

[Answer]: A) All months that have expenses

## Question 8
Should the pie chart on the dashboard follow a period filter?

A) All-time only

B) Current month only

C) A month selector, defaulting to the current month

D) Other (please describe after [Answer]: tag below)

[Answer]: A) All-time only
