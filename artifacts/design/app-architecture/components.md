# Components

## Backend (FastAPI, `code/backend`)
| # | Component | Responsibility | FR / Stories |
|---|---|---|---|
| B1 | auth | Registration, login, JWT issue/verify, password hashing, login rate limiting, role guards | FR-1, US-14, US-18, US-19 |
| B2 | users | Admin management of users (attendants, customers, roles, activation) | FR-1, US-3 |
| B3 | areas | Parking area CRUD | FR-2, US-1 |
| B4 | slots | Slot CRUD, status, live availability | FR-3, US-2, US-13 |
| B5 | vehicles | Vehicle registration (customer and walk-in) | FR-4, US-15 |
| B6 | reservations | Create/cancel/expire reservations, conflict prevention | FR-5, US-9, US-16, US-20 |
| B7 | parking_records | Entry and exit, slot status updates, reservation fulfilment | FR-6, US-8, US-10 |
| B8 | tariffs | Tariff configuration and fee calculation | FR-7, US-4, US-10 |
| B9 | payments | Record payments, outstanding balance | FR-8, US-11 |
| B10 | violations | Record, pay, waive violations | FR-9, US-5, US-12 |
| B11 | reports | Occupancy, revenue, counts, violations summary, CSV export | FR-10, US-6 |
| B12 | audit | Append-only audit log of key actions | FR-11, US-7 |
| B13 | core | Config, DB session, security helpers, error handling, CORS | NFR |

## Frontend (React, `code/frontend`)
| # | Component | Responsibility |
|---|---|---|
| F1 | api client | Axios/fetch wrapper, token attach, 401/403 handling |
| F2 | auth context + route guards | Session state, role-based routing |
| F3 | admin section | Areas, slots, users, tariffs, violations, reports, audit log |
| F4 | attendant section | Entry/exit, reservations at gate, payments, violations, availability board |
| F5 | customer section | Vehicles, reservations, history, fees, violations |
| F6 | shared UI | Layout, navigation, tables, forms, status badges, empty/loading/error states |

## Interfaces
Each backend component exposes a REST router under `/api/<component>`, an internal service class, and ORM models. Frontend talks to backend only via F1.
