# Services

Each backend service wraps one component's business rules and owns its DB transactions.

| Service | Responsibility | Orchestrates |
|---|---|---|
| AuthService | Credentials check, token lifecycle | UserComponent |
| InventoryService | Areas and slots management | AreaSlotComponent |
| VehicleService | Vehicle ownership rules | VehicleComponent |
| ReservationService | Conflict detection, lifecycle | ReservationComponent, AreaSlotComponent |
| ParkingService | Entry/exit workflow in one transaction | ParkingSessionComponent, AreaSlotComponent, ReservationComponent, FeeComponent |
| BillingService | Fee calculation and payments | FeeComponent |
| ViolationService | Violation lifecycle and fines | ViolationComponent |
| ReportService | Aggregation queries | ReportComponent |

## Key orchestration
- **Entry**: validate vehicle/slot compatibility -> check no active session for vehicle or slot -> check reservation for that slot/time -> create session -> set slot occupied (single transaction).
- **Exit**: load active session -> calculate fee -> close session -> set slot available -> return fee due.
- **Payment**: attach payment to session; mark paid when amount covers fee.
