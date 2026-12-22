# Business Logic Model: Backend API

## Request pipeline

1. Check the origin for requests that change data.
2. Identify the signed-in user (all routes except register and sign-in).
3. Validate the input (400 with a message for each field).
4. Find the decision by id **and** user (404 if none).
5. Check that nested ids belong to it (404).
6. Check the status allows the action (409).
7. Apply the change and set the decision's `updatedAt`, including for nested changes.
8. Return the fresh decision view.

Steps 6 and 7 run in one transaction, so two requests cannot both pass the status check.

## Scoring

```text
maximum = 5 x (sum of all criterion weights)

for each option:
    total      = sum of (weight x rating) over the criteria it is rated on
    complete   = criteria exist AND every criterion is rated
    percentage = complete ? round(total / maximum x 100) : null

best = highest total among complete options
isHighest = complete AND total == best
```

**Example**: weights Cost 5 and Risk 3 give a maximum of 40.

| Option | Ratings | Total | Percentage | Highest |
|---|---|---|---|---|
| A | Cost 4, Risk 2 | 26 | 65 | Yes |
| B | Cost 2, Risk 5 | 25 | 63 | No |
| C | Cost 5 only | 25 | none (incomplete) | No |

## Workflows

### Status lifecycle

```text
          decide              review
 open  ----------->  decided  ------->  reviewed
   ^                    |
   +------- reopen -----+
```

### Save a final decision
Check the status is Open and the option belongs to the decision, score all options, copy the snapshot, create the final record and set the status to Decided, all in one transaction.

### Reopen
Check the status is Decided, delete the final record and set the status to Open.

### Record a review
Check the status is Decided, create the review and set the status to Reviewed.

### Sessions
Register or sign in creates a random token, stores its hash with an expiry 7 days ahead and sends the token in a cookie. Each request hashes the cookie token and looks it up. An expired session is deleted when it is next used.

## Views

- **List**: the user's decisions, most recently updated first, each with status, review date (null while Open) and `reviewState`.
- **Detail**: the decision with criteria, options and points in the order they were added, live scores, the final record and the review.

## Story coverage

| Story | Covered by |
|---|---|
| US-1 | Sessions, request pipeline |
| US-2, US-3 | Views, request pipeline |
| US-4, US-5 | Request pipeline, validation rules |
| US-6 | Scoring |
| US-7, US-8 | Status lifecycle |
| US-9 | Review due rules |
| US-10 | Record a review |
