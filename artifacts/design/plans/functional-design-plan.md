# Functional Design Plan: Expense Tracker App

## Steps
- [ ] Analyze unit context (unit-of-work, story map, app architecture)
- [ ] Answer clarifying questions below
- [ ] Generate business-logic-model.md
- [ ] Generate business-rules.md
- [ ] Generate domain-entities.md
- [ ] Generate frontend-components.md

## Questions

## Question 1
How should a login session behave?

A) JWT access token valid 60 minutes, stored in memory/localStorage, re-login on expiry

B) JWT valid 24 hours, stored in localStorage

C) Short access token plus refresh token

D) Other (please describe after [Answer]: tag below)

[Answer]: A) JWT access token valid 60 minutes, stored in memory/localStorage, re-login on expiry

## Question 2
How should the forgot-password request respond for an email that is not registered?

A) Same generic success message either way (prevents account enumeration)

B) Tell the user the email is not found

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Same generic success message either way (prevents account enumeration)

## Question 3
What are the amount limits and date rules for an expense?

A) Amount 0.01 to 9,999,999.99; date may not be in the future

B) Amount > 0 with no upper limit; any date allowed

C) Amount 0.01 to 9,999,999.99; any date allowed

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Amount 0.01 to 9,999,999.99; date may not be in the future

## Question 4
What page size and default sort should transaction history use?

A) 10 per page, newest date first

B) 20 per page, newest date first

C) 50 per page, newest date first

D) Other (please describe after [Answer]: tag below)

[Answer]: A) 10 per page, newest date first

## Question 5
How should the monthly trend chart choose its months?

A) Last 6 months including the current one, empty months shown as 0

B) Last 12 months including the current one, empty months shown as 0

C) Only months that have expenses

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Last 6 months including the current one, empty months shown as 0

## Question 6
What should the dashboard "monthly summary" month selector allow?

A) Any month, defaulting to the current month

B) Only months that contain expenses

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Any month, defaulting to the current month

## Question 7
Should the description/note be limited, and what happens on delete?

A) Note max 200 characters; delete is permanent after a confirm dialog

B) Note max 500 characters; delete is permanent after a confirm dialog

C) Note max 200 characters; soft delete (hidden but kept)

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Note max 200 characters; delete is permanent after a confirm dialog

## Question 8
Which password rules apply at registration and reset?

A) Minimum 8 characters only

B) Minimum 8 characters with at least one letter and one number

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Minimum 8 characters only
