# Business Logic Model: warranty-service-platform

## Lifecycle State Machine
```
SUBMITTED --assign--> ASSIGNED --schedule--> SCHEDULED --start--> IN_PROGRESS --complete--> COMPLETED
    |                    |   ^                  |   ^
    |                    |   +-reassign         |   +-reschedule / reassign
    +--cancel------------+--cancel--------------+--cancel--> CANCELLED
```
Final states: COMPLETED, CANCELLED. Cancel not allowed from IN_PROGRESS.

## Flows

### F1 Register and Login
1. Register: validate fields, ensure email unique, hash password, create CUSTOMER, return JWT and user.
2. Login: verify credentials, return JWT and user; failure returns 401 generic message.

### F2 Register Product
1. Validate input (BR-P2, BR-W ranges).
2. Normalize serial; reject if the same owner already has it (BR-P3).
3. Compute warrantyExpiry (BR-W1); save; return product with warrantyState and daysRemaining.

### F3 View Warranty
Derive state and days from expiry and today (BR-W2, BR-W3) on every read; nothing stored beyond expiry.

### F4 Admin Edit Warranty
Admin sets warrantyMonths; recompute expiry; existing request flags untouched (BR-W5).

### F5 Submit Service Request
1. Load product; AccessPolicy: caller must own it.
2. inWarranty = isInWarranty(product, today) (BR-W4).
3. Create request SUBMITTED, write initial StatusHistory; return it.

### F6 Assign Technician (Admin)
1. Load request; status must be SUBMITTED, or ASSIGNED/SCHEDULED for reassignment (BR-S4).
2. Verify target is TECHNICIAN.
3. Set technician; if SUBMITTED, status -> ASSIGNED; write StatusHistory (detail: technician name).

### F7 Schedule Repair (Admin)
1. Status must be ASSIGNED or SCHEDULED; technician required.
2. Validate scheduledAt (BR-S5).
3. Set scheduledAt; if ASSIGNED, status -> SCHEDULED; write StatusHistory (detail: date/time).

### F8 Start Work (assigned Technician)
Status must be SCHEDULED and caller must be the assigned technician; status -> IN_PROGRESS; history row.

### F9 Complete (assigned Technician or Admin)
Status must be IN_PROGRESS; set completedAt and optional summary; status -> COMPLETED; history row; request locks.

### F10 Cancel (owner Customer or Admin)
Allowed from SUBMITTED, ASSIGNED, SCHEDULED; status -> CANCELLED; history row; request locks.

### F11 Log Parts and Notes
1. AccessPolicy: assigned Technician or Admin.
2. Reject if request is final (BR-R2) or has no technician assigned.
3. Validate and append; part removal Admin-only while not final.

### F12 Service History
- Per product: gather the product's requests with StatusHistory, parts and notes; map to chronological HistoryEntry items (type, timestamp, actor, description).
- Per customer: same across all of the customer's products.
- Access: owner or Admin.

### F13 Admin Overview
List requests with filters (status, technician, created date range) paged, newest first; list users and technicians; change roles (BR-U2, BR-U3).

### F14 Deletions
Product or user delete: check for referencing service requests; if any, reject with 409 (BR-P5, BR-U3).

## Error Mapping
| Situation | HTTP | code |
|---|---|---|
| Field validation | 400 | VALIDATION_ERROR |
| Bad credentials | 401 | INVALID_CREDENTIALS |
| Role not allowed | 403 | FORBIDDEN |
| Not found or not owned (Customer) | 404 | NOT_FOUND |
| Invalid transition | 409 | INVALID_TRANSITION |
| Locked request | 409 | REQUEST_LOCKED |
| Duplicate serial / email | 409 | DUPLICATE_SERIAL / DUPLICATE_EMAIL |
| Delete blocked | 409 | HAS_SERVICE_REQUESTS |
