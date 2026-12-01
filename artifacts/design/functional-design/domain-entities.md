# Domain Entities: marketplace-platform

All ids are integers (PK). Timestamps are UTC `created_at` / `updated_at`. Money is `Numeric(12,2)` USD.

## User
| Field | Type | Notes |
|---|---|---|
| id | int | |
| email | str | unique, lowercase |
| password_hash | str | bcrypt |
| full_name | str | 1-100 chars |
| role | enum | client, freelancer, admin |
| is_active | bool | false = suspended |

## Project
| Field | Type | Notes |
|---|---|---|
| id | int | |
| client_id | FK User | |
| title | str | 3-150 |
| description | text | required |
| budget | Decimal | > 0 |
| deadline | date | optional, not in the past on create |
| status | enum | draft, published, in_progress, completed, closed |
| requirements | list[ProjectRequirement] | ordered |

## ProjectRequirement
id, project_id, text (1-500), position (int).

## Proposal
| Field | Type | Notes |
|---|---|---|
| id | int | |
| project_id | FK | unique with freelancer_id |
| freelancer_id | FK User | |
| cover_letter | text | required |
| bid_amount | Decimal | > 0 |
| estimated_days | int | > 0 |
| status | enum | pending, accepted, rejected, withdrawn |

## Contract
| Field | Type | Notes |
|---|---|---|
| id | int | |
| project_id | FK | unique (one contract per project) |
| proposal_id | FK | unique |
| client_id, freelancer_id | FK User | |
| amount | Decimal | defaults to bid_amount |
| status | enum | active, completed, cancelled |

Note: a cancelled contract frees the project (returns to published); the unique project constraint applies to non-cancelled contracts only (enforced in service by checking for an active/completed contract; DB uniqueness is on proposal_id).

## Milestone
| Field | Type | Notes |
|---|---|---|
| id | int | |
| contract_id | FK | |
| title | str | 1-150 |
| description | text | optional |
| amount | Decimal | > 0 |
| due_date | date | optional |
| status | enum | pending, in_progress, completed |

## Deliverable
| Field | Type | Notes |
|---|---|---|
| id | int | |
| milestone_id | FK | many per milestone (history retained) |
| submitted_by | FK User | freelancer |
| title | str | 1-150 |
| link | str | optional URL |
| notes | text | optional; link or notes required |
| status | enum | submitted, accepted, rejected |
| feedback | text | required when rejected |

## Message
id, contract_id, sender_id, body (1-2000), created_at.

## Payment
| Field | Type | Notes |
|---|---|---|
| id | int | |
| milestone_id | FK | contract derived through milestone |
| recorded_by | FK User | client or admin |
| amount | Decimal | > 0 |
| paid_on | date | |
| method_note | str | optional, max 200 |
| status | enum | pending, paid, failed |

## Relationships
User 1-N Project; Project 1-N Requirement, Proposal; Proposal 0..1 Contract; Contract 1-N Milestone, Message; Milestone 1-N Deliverable, Payment.
