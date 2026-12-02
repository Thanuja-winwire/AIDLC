# Components

## Backend (backend-api)
| Component | Responsibility | FR |
|---|---|---|
| AuthComponent | Login, JWT issue/verify, password hashing, role guards | FR-1 |
| UserComponent | Customer self-registration, Admin-managed accounts | FR-1 |
| AreaSlotComponent | CRUD for areas and slots, slot status | FR-2 |
| VehicleComponent | Vehicle registration with unique plate and ownership | FR-3 |
| ReservationComponent | Slot and time-window reservations, conflict checks, cancel/expire | FR-4 |
| ParkingSessionComponent | Entry and exit records, duplicate prevention, reservation honoring | FR-5 |
| FeeComponent | Hourly rate config, fee calculation, payment recording | FR-6 |
| ViolationComponent | Log, pay and waive violations | FR-7 |
| ReportComponent | Live occupancy and date-range reports, optional CSV | FR-8 |
| Persistence layer | SQLAlchemy models and session management | all |

## Frontend (frontend-web)
| Component | Responsibility |
|---|---|
| ApiClient | Single fetch wrapper: base URL, token header, error mapping |
| AuthContext and RouteGuard | Session state, role-based route protection |
| Layout and Navigation | Role-aware shell, sidebar, page chrome |
| Admin screens | Users, areas, slots, rates, violations, reports |
| Attendant screens | Vehicles, reservations, entry/exit, payments, violations, occupancy |
| Customer screens | My vehicles, reservations, history and fees, violations |
| Shared UI kit | Tables, forms, status badges, empty/loading/error states |
