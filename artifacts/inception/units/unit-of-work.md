# Units of Work

## Unit: parking-management-app (single unit)
A monolithic web application: FastAPI backend and React frontend in one codebase, one database, delivered together.

### Responsibilities
Everything in the specs: authentication and RBAC, areas and slots, vehicles, reservations, entry/exit, tariffs and fees, payments, violations, reports with CSV export, and the audit log.

### Logical modules (backend)
| Module | Responsibility |
|---|---|
| auth | Registration, login, tokens, rate limiting, role enforcement |
| users | Admin management of attendants and accounts |
| areas_slots | Parking areas, slots, live availability |
| vehicles | Vehicle registration |
| reservations | Reservations, conflict prevention |
| parking | Entry/exit records, fee calculation |
| tariffs | Per-vehicle-type rates |
| payments | Manual payment recording and balances |
| violations | Violations and fines |
| reports | Occupancy, revenue, violations reports, CSV |
| audit | Audit log |

### Frontend areas
Role-based sections: Admin, Attendant, Customer, plus shared login and registration.

### Code organization (greenfield)
```
code/
  backend/   (FastAPI app, tests)
  frontend/  (React app)
  README.md
```
Local dev ports and the frontend API proxy are configured so both halves connect by default.
