# Specification — Parking Management System

**Workflow type**: Simple | **Version**: 1

## 1. Intent
Web-based system to manage parking areas, slots, vehicle registrations, reservations, entry/exit records, fees, violations, and occupancy reports, for Admin, Attendant, and Customer roles.

## 2. Decisions (from clarifying answers)
| Topic | Decision |
|---|---|
| Stack | React frontend, Python FastAPI backend, SQLite (dev) / PostgreSQL (prod) |
| Fees | Tiered per vehicle type: first-hour rate, additional-hour rate, daily maximum |
| Auth/payments | Email/password login, role-based access; payments recorded manually by attendants (no gateway) |
| Extensions | Security baseline enforced |

## 3. Roles
- **Admin**: manages users, parking areas, slots, fee tariffs, views all reports, manages violations (incl. fines/waivers).
- **Attendant**: records vehicle entry/exit, assigns slots, records payments, issues violations, handles reservations at the gate.
- **Customer**: registers/manages own vehicles, creates/cancels reservations, views own parking history, fees, payments, and violations.

## 4. Functional Requirements
- FR-1 Authentication & RBAC: register (customers), login/logout, role-restricted endpoints and screens.
- FR-2 Parking areas: CRUD areas (name, location, vehicle types supported, capacity).
- FR-3 Slots: CRUD slots per area (number, type, status: available/occupied/reserved/out-of-service); real-time availability view.
- FR-4 Vehicle registration: customers register vehicles (plate unique, type: car/motorcycle/truck, make/model); attendants may register walk-in vehicles.
- FR-5 Reservations: customers reserve a slot for a time window; conflict prevention; cancel; statuses (active/cancelled/expired/fulfilled).
- FR-6 Entry/exit: attendant records entry (plate, slot, timestamp) and exit; slot status updates automatically; reservation linked if exists.
- FR-7 Fees: tiered tariff per vehicle type (first hour, additional hour, daily max); fee computed at exit, rounded up to the next hour; Admin configures tariffs.
- FR-8 Payments: attendant records payment (cash/card/other, amount, reference) against a parking record; exit requires payment or recorded outstanding balance.
- FR-9 Violations: attendant/admin record violations (type, notes, fine amount, vehicle, optional record); statuses (open/paid/waived); customers view own.
- FR-10 Reports: occupancy by area (current and over a date range), revenue summary, entries/exits counts, violations summary; Admin-only, with CSV export.
- FR-11 Audit: key actions (entry/exit, payments, violation changes, tariff changes) logged with user and timestamp.

## 5. Non-Functional Requirements
- Security baseline: password hashing (bcrypt/argon2), JWT with expiry, server-side authorization on every endpoint, input validation, parameterized queries via ORM, no secrets in code, CORS restricted, rate limiting on login, secure error messages, HTTPS in deployment, dependency pinning.
- Performance: typical requests under 500 ms for up to a few hundred slots.
- Usability: responsive, polished UI with role-based navigation.
- Reliability: transactional slot state changes to prevent double-booking/occupancy.
- Testability: unit and API tests for fee calculation, reservation conflicts, and RBAC.

## 6. Out of Scope
Payment gateway integration, license-plate recognition hardware, mobile native apps, notifications (email/SMS).

## 7. Assumptions
- Single parking operator, single time zone (stored in UTC).
- Fees rounded up to the next full hour; daily max applies per 24-hour period.
- Admin accounts seeded; Attendant accounts created by Admin; Customers self-register.
