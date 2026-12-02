# Specification: Parking Management System

## 1. Overview
A web-based parking management system for managing parking areas, slots, vehicles, reservations, entry/exit records, fees, violations and occupancy reports, with Admin, Attendant and Customer roles.

## 2. Technology Decisions (from approved answers)
- Backend: Python (FastAPI)
- Frontend: React web app
- Database: SQLite (default for dev), PostgreSQL-compatible via SQLAlchemy
- Auth: username/password, role-based access control (JWT)
- Payments: recorded manually by Attendant (cash/card); no gateway
- Fees: flat hourly rate per vehicle type, rounded up to next hour
- Reservations: specific slot + time window with conflict checks
- Violations: logged by attendants with a fine amount

## 3. Roles and Permissions
| Capability | Admin | Attendant | Customer |
|---|---|---|---|
| Manage users/roles | Yes | No | No |
| Manage areas, slots, rates | Yes | No | No |
| Register vehicles | Yes | Yes | Own only |
| Create/cancel reservations | Yes | Yes | Own only |
| Record entry/exit, take payment | Yes | Yes | No |
| Log/resolve violations | Yes | Yes | View own |
| View occupancy reports | Yes | View | No |
| View own history/fees | - | - | Yes |

## 4. Functional Requirements
### FR-1 Authentication & Users
- Login with username/password; role-based route and API protection.
- Customers can self-register; Admin creates Attendant/Admin accounts.

### FR-2 Parking Areas & Slots
- CRUD parking areas (name, location, capacity).
- CRUD slots per area (number, vehicle type supported, status: available/occupied/reserved/out-of-service).

### FR-3 Vehicle Registration
- Register vehicle (plate number unique, type: car/motorcycle/truck, owner customer).
- Customers manage own vehicles; staff can register on behalf of customers.

### FR-4 Reservations
- Reserve a specific slot for a vehicle and time window.
- Reject overlapping reservations for the same slot; reject out-of-service slots.
- Statuses: active, cancelled, completed, expired. Cancel allowed before start.

### FR-5 Entry and Exit Records
- Attendant records entry (vehicle, slot, timestamp); slot becomes occupied. Honors a reservation if one exists for that slot/time.
- Attendant records exit; system computes fee; slot becomes available.
- Prevent duplicate active entries for a vehicle or slot.

### FR-6 Parking Fees and Payments
- Admin configures hourly rate per vehicle type.
- Fee = ceil(hours parked) x hourly rate (minimum 1 hour).
- Attendant records payment (method cash/card, amount, time); exit is marked paid. Unpaid fees remain visible.

### FR-7 Violations
- Attendant logs violation (vehicle, type e.g. overstay/wrong slot/no reservation, notes, fine amount).
- Statuses: open, paid, waived. Attendant/Admin can record fine payment; Admin can waive. Customers view their own violations.

### FR-8 Occupancy Reports
- Current occupancy per area (total, occupied, reserved, available, %).
- Date-range report: entries, exits, revenue (fees and fines), violations count, per area.
- Admin and Attendant view; CSV export optional.

## 5. Non-Functional Requirements
- Security: hashed passwords, JWT, server-side role enforcement, input validation.
- Reliability: transactional slot status changes to avoid double-booking/double-entry.
- Usability: responsive, professionally styled UI with empty/loading/error states.
- Performance: normal operations respond under 500 ms for single-site scale.
- Testing: unit tests for fee calculation, reservation conflicts and entry/exit logic.

## 6. Out of Scope
Real payment gateway, license plate recognition, hardware gates, notifications (email/SMS), multi-tenant support.

## 7. Assumptions
- Single parking operator, single time zone.
- Fine amounts are entered by the attendant per violation.
- Slots are typed by vehicle type; a vehicle may only occupy a compatible slot.
