# Business Rules — parking-management-app

## Access control
- BR-1 Role permissions: ADMIN all; ATTENDANT entry/exit, payments, violations (create), reservations at gate, availability, vehicles; CUSTOMER own vehicles, reservations, history, fees, violations only.
- BR-2 Customers may never read another user's data; return 404 for foreign resources.
- BR-3 Reports, tariffs, users, areas, slots management and audit log: ADMIN only.

## Authentication
- BR-4 Password: min 8 chars with letter and digit; stored hashed only.
- BR-5 5 failed logins lock the account 15 minutes; login endpoint rate-limited per IP; error message is always generic.
- BR-6 JWT expires in 60 minutes; deactivated users are rejected on every request.
- BR-7 Email unique, case-insensitive.

## Areas, slots, vehicles
- BR-8 Area name unique; slots (area, number) unique; slots cannot exceed area capacity.
- BR-9 Areas/slots with history are deactivated, not deleted. A slot with an ACTIVE record or reservation cannot be set OUT_OF_SERVICE or deleted.
- BR-10 Plate normalized (uppercase, spaces/hyphens removed), globally unique. Vehicle type must be CAR, MOTORCYCLE or TRUCK, and must match slot type.
- BR-11 A customer may only reserve with own vehicles.

## Reservations
- BR-12 start < end, start not in the past, duration at most 24 hours.
- BR-13 No overlap of ACTIVE reservations on a slot; enforced under a row lock in one transaction (conflict -> 409).
- BR-14 Only ACTIVE reservations can be cancelled; fulfilled/expired/cancelled are final.
- BR-15 No-show: reservation EXPIRED when end passes without entry; slot released 30 min after start if unclaimed.
- BR-16 Vehicle may have at most one ACTIVE reservation overlapping any given window.

## Entry / exit
- BR-17 A vehicle can have only one ACTIVE parking record; a slot only one.
- BR-18 Entry slot must be AVAILABLE (or reserved for this vehicle) and type-compatible.
- BR-19 Exit only for ACTIVE records; exit_time > entry_time.
- BR-20 Entry and exit are atomic with the slot status change.
- BR-21 On exit with unpaid balance, explicit attendant confirmation is required; balance remains collectible later.

## Fees and payments
- BR-22 Exactly one ACTIVE tariff per vehicle type; rates >= 0, daily_max >= first_hour_rate. Tariff changes apply only to future exits, and are audited.
- BR-23 Duration rounds up to the next full hour, minimum 1 hour; daily max applies per 24-hour period (see fee formula).
- BR-24 Payment amount > 0 and <= outstanding balance; method in CASH, CARD, OTHER; payments are never edited or deleted.
- BR-25 Fee is computed once at exit and stored; later tariff edits do not change it.

## Violations
- BR-26 fine_amount >= 0; vehicle required; notes required for WAIVED.
- BR-27 Status transitions only OPEN -> PAID or OPEN -> WAIVED; waivers by Admin only.
- BR-28 Attendants cannot edit or delete a violation after creation, other than marking it paid.

## Reports and audit
- BR-29 Date range: from <= to, max 366 days. CSV export uses same filters and escapes cells starting with = + - @ to prevent formula injection.
- BR-30 Audit entries are append-only, include actor and UTC timestamp, and must not contain passwords or tokens.

## Validation and errors
- BR-31 All inputs validated server-side (types, lengths, enums); invalid -> 422 with field messages.
- BR-32 Not found -> 404; forbidden role -> 403; unauthenticated -> 401; conflict (double booking, occupied slot, duplicate plate) -> 409.
- BR-33 Error responses never expose stack traces or internal details.
