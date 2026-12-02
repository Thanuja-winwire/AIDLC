# Application Architecture: Parking Management System

## Style
Two-unit web app: a layered FastAPI REST backend and a React SPA. Backend layers are router, service, model. Role enforcement is server-side.

## Units
- **backend-api**: components Auth, User, AreaSlot, Vehicle, Reservation, ParkingSession, Fee, Violation, Report.
- **frontend-web**: ApiClient, AuthContext/RouteGuard, Layout, role screens, shared UI kit.

## Services
AuthService, InventoryService, VehicleService, ReservationService, ParkingService, BillingService, ViolationService, ReportService.

## Core Data Entities (detailed in Functional Design)
User, ParkingArea, Slot, Vehicle, Reservation, ParkingSession, Rate, Payment, Violation.

## API Surface (prefix `/api`)
`/auth`, `/users`, `/areas`, `/slots`, `/vehicles`, `/reservations`, `/sessions`, `/rates`, `/payments`, `/violations`, `/reports`.

## Key Decisions
- Transactions in services guarantee no double-booking or double-entry.
- Fee = ceil(hours) x hourly rate by vehicle type, minimum 1 hour.
- Ownership checks for Customers are applied in services, not only routers.
- Frontend uses one API client and a dev proxy, so local run needs no manual wiring.

## Coverage
FR-1 Auth/User, FR-2 AreaSlot, FR-3 Vehicle, FR-4 Reservation, FR-5 ParkingSession, FR-6 Fee, FR-7 Violation, FR-8 Report. All covered.

Details: components.md, component-methods.md, services.md, component-dependency.md.
