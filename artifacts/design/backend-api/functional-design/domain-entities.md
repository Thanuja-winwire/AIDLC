# Domain Entities: Backend API

## Relationships

```text
User 1--* Session
User 1--* Decision
Decision 1--* Option 1--* Point
Decision 1--* Criterion
Option 1--* Rating *--1 Criterion
Decision 1--0..1 FinalRecord
Decision 1--0..1 Review
```

## Entities

All ids are opaque strings. Timestamps are set by the server.

| Entity | Attributes | Notes |
|---|---|---|
| User | id, email, passwordHash, createdAt | `email` is unique and stored in lower case |
| Session | id, userId, tokenHash, expiresAt, createdAt | `tokenHash` is unique. The raw token is never stored |
| Decision | id, userId, title, description?, status, createdAt, updatedAt | `status` is `open`, `decided` or `reviewed` |
| Option | id, decisionId, name, createdAt | |
| Point | id, optionId, type, text, createdAt | `type` is `pro` or `con` and cannot be changed |
| Criterion | id, decisionId, name, weight, createdAt | `weight` is a whole number from 1 to 5 |
| Rating | optionId, criterionId, value | One per option and criterion. `value` is a whole number from 1 to 5 |
| FinalRecord | decisionId, chosenOptionId, rationale?, reviewDate, decidedAt, snapshot | At most one per decision |
| Review | decisionId, outcome, successRating, lessons?, reviewedAt | At most one per decision |

## Snapshot

A self-contained copy taken when the final decision is saved: `{ criteria: Criterion[], options: OptionView[] }`. Each option carries its name, pros, cons, ratings, total, percentage, completeness and highest flag. `chosenOptionId` refers to an option inside the snapshot. The title and description are not part of it.

## Calculated values (never stored outside the snapshot)

- `total`, `percentage`, `complete`, `isHighest` for each option
- `reviewState` for each decision

## Invariants

| Status | FinalRecord | Review |
|---|---|---|
| `open` | None | None |
| `decided` | Present | None |
| `reviewed` | Present | Present |

## Removal

| Removing | Also removes |
|---|---|
| Decision | Options, points, criteria, ratings, final record, review |
| Option | Its points and ratings |
| Criterion | Its ratings |
| Session (sign out) | Nothing else |
