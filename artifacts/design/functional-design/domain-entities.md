# Domain Entities — parking-management-app

All timestamps stored in UTC. Monetary amounts are decimals with 2 places. All entities have `id` (integer PK), `created_at`, `updated_at`.

## Entities

### User
| Field | Type | Notes |
|---|---|---|
| email | string | unique, lowercase, required |
| password_hash | string | bcrypt/argon2, never returned |
| full_name | string | required |
| role | enum | ADMIN, ATTENDANT, CUSTOMER |
| is_active | bool | default true |
| failed_login_count / locked_until | int / datetime | login throttling |

### ParkingArea
name (unique), location, capacity (derived check vs slots), supported_vehicle_types (set of CAR, MOTORCYCLE, TRUCK), is_active.

### Slot
area_id (FK), number (unique within area), vehicle_type (CAR/MOTORCYCLE/TRUCK), status enum: AVAILABLE, OCCUPIED, RESERVED, OUT_OF_SERVICE. Unique (area_id, number).

### Vehicle
plate (unique, normalized uppercase, no spaces), vehicle_type, make, model, owner_id (FK User, nullable for walk-ins), is_walk_in (bool).

### Reservation
customer_id, vehicle_id, slot_id, start_time, end_time, status enum: ACTIVE, CANCELLED, EXPIRED, FULFILLED.

### ParkingRecord
vehicle_id, slot_id, reservation_id (nullable), entry_time, exit_time (nullable), entry_attendant_id, exit_attendant_id (nullable), fee_amount (nullable until exit), amount_paid (default 0), status enum: ACTIVE, COMPLETED. Derived: balance = fee_amount - amount_paid.

### Tariff
vehicle_type (one ACTIVE tariff per type), first_hour_rate, additional_hour_rate, daily_max, is_active, effective_from.

### Payment
parking_record_id, amount (>0), method enum: CASH, CARD, OTHER, reference (optional), recorded_by (FK User), paid_at.

### Violation
vehicle_id, parking_record_id (nullable), violation_type (string/enum: OVERSTAY, WRONG_SLOT, NO_RESERVATION, OTHER), notes, fine_amount (>=0), status enum: OPEN, PAID, WAIVED, issued_by, resolved_by (nullable), resolved_at.

### AuditLog
actor_id, action (string), entity_type, entity_id, details (JSON text, no secrets), timestamp. Append-only.

## Relationships
- User 1..* Vehicle (owner); User 1..* Reservation (customer)
- ParkingArea 1..* Slot
- Slot 1..* Reservation; Slot 1..* ParkingRecord over time
- Vehicle 1..* Reservation, ParkingRecord, Violation
- Reservation 0..1 ParkingRecord
- ParkingRecord 1..* Payment; 0..* Violation
- Tariff keyed by vehicle_type (no FK)

## Key constraints
- At most one ACTIVE ParkingRecord per vehicle and per slot (partial unique indexes or transactional check).
- Slot.status is consistent with active records and reservations (see business-rules.md).
- Reservation time windows for the same slot with status ACTIVE must not overlap.
