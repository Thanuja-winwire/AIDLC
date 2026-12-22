# Functional Design Plan: Backend API

**Unit**: `backend-api` (first of two)
**Stories**: US-1 to US-10

## Steps

- [x] Define domain entities and their relationships
- [x] Define validation rules for every input
- [x] Define scoring, tie and incomplete-option logic
- [x] Define the status lifecycle (Open, Decided, Reviewed) and which actions each allows
- [x] Define the saved record and review-due logic
- [x] Define account, session, ownership and error rules

## Proposed rules (say if any are wrong)

- Email addresses are matched without regard to letter case.
- A score percentage is rounded to a whole number. Ties are judged on the total.
- A newly added criterion makes every option incomplete until it is rated.
- A final decision can be saved even if some options are incomplete.
- A decision can be deleted in any status.

## Questions

## Question 1
What can be changed after a final decision is saved?

A) Title and description only. Options, pros, cons, criteria and ratings are locked until the decision is reopened (Recommended)

B) Nothing until the decision is reopened

C) Everything can be edited. The saved record stays as it was

X) Other (please describe after [Answer]: tag below)

[Answer]: A) Title and description only. Options, pros, cons, criteria and ratings are locked until the decision is reopened (Recommended)

## Question 2
What happens to the saved record when a decision is reopened?

A) It is discarded, and deciding again creates a new record (Recommended)

B) Earlier records are kept as a history you can view (adds a history screen)

X) Other (please describe after [Answer]: tag below)

[Answer]: A) It is discarded, and deciding again creates a new record (Recommended)

## Question 3
Which review dates are allowed when saving a final decision?

A) Today or later (Recommended)

B) Any date, including past dates, so earlier decisions can be recorded

X) Other (please describe after [Answer]: tag below)

[Answer]: A) Today or later (Recommended)

## Question 4
Which password and text length limits should apply?

A) Password 8 to 72 characters; titles and names up to 200; longer text up to 2,000 (Recommended)

B) Password 12 to 72 characters; same text limits

C) Password 8 to 72 characters; titles and names up to 200; longer text up to 10,000

X) Other (please describe after [Answer]: tag below)

[Answer]: A) Password 8 to 72 characters; titles and names up to 200; longer text up to 2,000 (Recommended)
