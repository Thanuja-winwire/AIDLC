# Domain Entities: warranty-service-platform

Technology-agnostic. Sources: specs.md, stories.md, app-architecture.md, approved functional-design-plan.md.

## Enums
- Role: CUSTOMER, TECHNICIAN, ADMIN
- RequestStatus: SUBMITTED, ASSIGNED, SCHEDULED, IN_PROGRESS, COMPLETED, CANCELLED
- Priority: LOW, MEDIUM, HIGH, URGENT
- WarrantyState: ACTIVE, EXPIRED

## User
| Field | Type | Constraints |
|---|---|---|
| id | identifier | generated |
| name | text | required, 1-100 chars |
| email | text | required, unique, valid email |
| passwordHash | text | required, BCrypt, never exposed |
| role | Role | required; self-registration always CUSTOMER |
| createdAt | timestamp | set on creation |

## Product
| Field | Type | Constraints |
|---|---|---|
| id | identifier | generated |
| owner | User (Customer) | required |
| name | text | required, 1-150 chars |
| model | text | required, 1-100 chars |
| serialNumber | text | required, 1-100 chars; unique per owner (case-insensitive, trimmed) |
| purchaseDate | date | required, not in the future |
| purchasePrice | decimal | optional, >= 0 |
| retailer | text | optional, max 150 |
| warrantyMonths | integer | required, 0-120 |
| warrantyExpiry | date | derived: purchaseDate + warrantyMonths; stored for filtering, recomputed on change |
| createdAt | timestamp | |

Derived (not stored): warrantyState, daysRemaining.

## ServiceRequest
| Field | Type | Constraints |
|---|---|---|
| id | identifier | generated |
| product | Product | required |
| customer | User | required, equals product owner |
| issueDescription | text | required, 10-2000 chars |
| priority | Priority | required, default MEDIUM |
| status | RequestStatus | required, default SUBMITTED |
| inWarranty | boolean | fixed at submission, never recalculated |
| technician | User (Technician) | null until ASSIGNED |
| scheduledAt | timestamp | null until SCHEDULED |
| completionSummary | text | optional, set on completion, max 2000 |
| createdAt, updatedAt, completedAt | timestamp | |

## StatusHistory
id, request, fromStatus (null for the initial entry), toStatus, changedBy (User), changedAt, detail (text, e.g. technician name or schedule). Append-only.

## PartUsage
id, request, partName (required, max 150), partNumber (optional, max 100), quantity (integer >= 1), unitCost (decimal >= 0, optional), addedBy (User), addedAt.

## RepairNote
id, request, author (User), text (required, max 2000), createdAt. Append-only.

## Relationships
- User (Customer) 1..* Product
- Product 1..* ServiceRequest (multiple open requests per product allowed)
- ServiceRequest 0..1 Technician (User)
- ServiceRequest 1..* StatusHistory (at least the initial entry)
- ServiceRequest 0..* PartUsage, 0..* RepairNote

## Integrity Constraints
- Unique (owner, normalized serialNumber) on Product.
- Product and User deletion are blocked while any ServiceRequest references them.
- Technician reference must point to a User with role TECHNICIAN.
