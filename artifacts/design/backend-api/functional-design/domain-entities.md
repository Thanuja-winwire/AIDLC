# Domain Entities: backend-api

All timestamps are UTC. Money is stored as Decimal(10,2). IDs are integer primary keys.

## User
| Field | Type | Notes |
|---|---|---|
| id | int | PK |
| username | str | unique, 3-50 chars |
| password_hash | str | bcrypt |
| full_name | str | required |
| role | enum | admin, attendant, customer |
| is_active | bool | default true |
| created_at | datetime | |

## ParkingArea
| Field | Type | Notes |
|---|---|---|
| id | int | PK |
| name | str | unique |
| location | str | |
| capacity | int | > 0; informational total, must be >= slot count |

## Slot
| Field | Type | Notes |
|---|---|---|
| id | int | PK |
| area_id | int | FK ParkingArea |
| number | str | unique within area |
| vehicle_type | enum | car, motorcycle, truck |
| status | enum | available, occupied, reserved, out_of_service |

`reserved` is a derived display status: a slot with an active reservation covering the current time and no active session. Persisted statuses are available, occupied, out_of_service; reports and slot listings compute reserved.

## Vehicle
| Field | Type | Notes |
|---|---|---|
| id | int | PK |
| plate_number | str | unique, normalized upper-case, no spaces |
| vehicle_type | enum | car, motorcycle, truck |
| owner_id | int | FK User (customer) |

## Reservation
| Field | Type | Notes |
|---|---|---|
| id | int | PK |
| slot_id | int | FK Slot |
| vehicle_id | int | FK Vehicle |
| customer_id | int | FK User, vehicle owner |
| start_time | datetime | |
| end_time | datetime | > start_time |
| status | enum | active, cancelled, completed, expired |
| created_at | datetime | |

## ParkingSession
| Field | Type | Notes |
|---|---|---|
| id | int | PK |
| vehicle_id | int | FK Vehicle |
| slot_id | int | FK Slot |
| reservation_id | int | FK Reservation, nullable |
| entry_time | datetime | |
| exit_time | datetime | nullable; null means active |
| fee_amount | Decimal | nullable until exit |
| payment_status | enum | unpaid, paid; set at exit (unpaid) |
| recorded_by | int | FK User (staff) |

## Rate
| Field | Type | Notes |
|---|---|---|
| id | int | PK |
| vehicle_type | enum | unique; car, motorcycle, truck |
| hourly_rate | Decimal | >= 0 |

## Payment
| Field | Type | Notes |
|---|---|---|
| id | int | PK |
| session_id | int | FK ParkingSession, nullable |
| violation_id | int | FK Violation, nullable |
| amount | Decimal | > 0 |
| method | enum | cash, card |
| paid_at | datetime | |
| recorded_by | int | FK User |

Exactly one of session_id or violation_id is set.

## Violation
| Field | Type | Notes |
|---|---|---|
| id | int | PK |
| vehicle_id | int | FK Vehicle |
| type | enum | overstay, wrong_slot, no_reservation, other |
| notes | str | optional |
| fine_amount | Decimal | >= 0 |
| status | enum | open, paid, waived |
| logged_at | datetime | |
| logged_by | int | FK User |

## Relationships
- ParkingArea 1..* Slot
- User(customer) 1..* Vehicle
- Vehicle 1..* Reservation, ParkingSession, Violation
- Slot 1..* Reservation, ParkingSession
- Reservation 0..1 ParkingSession
- ParkingSession 0..1 Payment; Violation 0..1 Payment

## Referential Protection
Areas, slots and vehicles that are referenced by sessions, reservations or violations cannot be deleted (see business-rules BR-DEL).
