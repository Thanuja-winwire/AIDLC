# Services (orchestration)

Each component has a service class holding its logic. Cross-component workflows are orchestrated by these services:

| Service | Orchestrates | Behaviour |
|---|---|---|
| EntryService (parking_records) | vehicles, slots, reservations, audit | Validate slot available/compatible or matching reservation, create record, set slot occupied, mark reservation fulfilled, audit; single transaction |
| ExitService (parking_records) | tariffs, payments, slots, audit | Compute fee, check payment/outstanding balance, close record, free slot, audit; single transaction |
| ReservationService | slots, vehicles | Overlap check and creation in one transaction; expiry job marks overdue reservations expired and releases slot |
| FeeService (tariffs) | tariffs | Pure fee calculation: round up to hour, first-hour + additional, daily max per 24h |
| PaymentService | parking_records, audit | Record payment, compute balance |
| ViolationService | vehicles, audit | Lifecycle open -> paid/waived; waive admin only |
| ReportService | records, payments, violations, slots | Read-only aggregate queries and CSV streaming |
| AuthService | users | Hashing, token issue, rate limiting |
| AuditService | all write services | Append-only log helper |

Pattern: routers are thin; services own transactions (unit of work per request via a DB session dependency).
