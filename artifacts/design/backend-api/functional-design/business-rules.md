# Business Rules: Backend API

## Input validation

Text is trimmed before it is checked, except passwords. An optional text field that is empty is stored as null.

| Field | Rule |
|---|---|
| email | Required, valid format, at most 254 characters, converted to lower case |
| password (register) | At least 8 characters and at most 72 bytes (the hashing limit, which non-English characters reach sooner). Not trimmed |
| password (sign in) | Required |
| title, option name, criterion name | Required, 1 to 200 characters |
| description, rationale, lessons | Optional, at most 2,000 characters |
| pro or con text, outcome | Required, 1 to 2,000 characters |
| type | `pro` or `con` |
| weight, rating value, successRating | Whole number from 1 to 5 |
| optionId (final) | Required, an option of this decision |
| reviewDate | Required, a real date as `YYYY-MM-DD`, today or later |

- A partial update (decision or criterion) needs at least one field.
- Duplicate option and criterion names are allowed.
- There is no limit on the number of decisions, options, points or criteria.

## Actions by status

| Action | Open | Decided | Reviewed |
|---|---|---|---|
| View | Yes | Yes | Yes |
| Edit title or description | Yes | Yes | Yes |
| Change options, pros, cons, criteria or ratings | Yes | No | No |
| Save final decision | Yes | No | No |
| Reopen | No | Yes | No |
| Record review | No | Yes | No |
| Delete | Yes | Yes | Yes |

A refused action returns 409 `INVALID_STATUS` and changes nothing.

## Scoring

- A higher rating is always more favourable.
- An option is complete only if the decision has at least one criterion and the option is rated on all of them.
- Only complete options can be highest. Every option tied on the highest total is marked.
- Pros and cons never affect scores.

## Decide, reopen and review

- The chosen option need not be the highest scoring, and it may be incomplete.
- At least one option is needed, since one must be chosen. Criteria are not required.
- Reopening discards the final record. Options, points, criteria and ratings are kept. Deciding again creates a new record.
- A review can be recorded at any time while Decided, including before the review date.
- A recorded review cannot be edited, and a Reviewed decision cannot be reopened.

## Review due

| Condition | `reviewState` |
|---|---|
| Decided, review date before today | `overdue` |
| Decided, review date is today | `due` |
| Anything else | `none` |

"Today" is the local date of the machine running the API.

## Accounts, sessions and ownership

- Passwords are stored only as salted hashes and are never returned.
- Registering an existing email (ignoring case) returns 409 `EMAIL_TAKEN`.
- An unknown email and a wrong password return the same 401 `INVALID_CREDENTIALS` message, and both do a hash comparison so that timing is similar.
- A session lasts 7 days from sign-in. An expired or unknown token returns 401 `UNAUTHENTICATED`. Signing out ends only that session.
- Every data request acts only on the signed-in user's decisions. Another user's decision returns 404, the same as a missing one.
- Nested ids must belong to the decision in the path, otherwise 404.
- A change sent from an unexpected origin returns 403 `FORBIDDEN_ORIGIN`.
