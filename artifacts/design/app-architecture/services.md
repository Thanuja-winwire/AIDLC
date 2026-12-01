# Services (Orchestration)

Each module has a service class holding business logic; services use their own repositories and call other modules only through those modules' services.

| Service | Responsibilities | Collaborators |
|---|---|---|
| AuthService | Registration, login, approval status | NotificationService |
| ListingService | Listing lifecycle, availability | - |
| RequestService | Request lifecycle, quantity reservation, scheduling | ListingService, DeliveryService, NotificationService |
| DeliveryService | Task lifecycle, claiming | RequestService (status sync), NotificationService |
| ExpiryService | Periodic sweep | ListingService, RequestService, DeliveryService, NotificationService |
| NotificationService | Create and read notifications | - |
| HistoryService | Query completed and past records | repositories read-only |
| AdminService | Aggregates and user management | AuthService, HistoryService |

## Orchestration patterns
- **Transaction per request**: each API call runs in one DB transaction (session dependency); services commit at the end.
- **Concurrency**: approve and claim use SELECT ... FOR UPDATE on the listing row and delivery task row respectively. Locks are taken in a fixed order (listing, then request, then task) to avoid deadlocks.
- **Approve flow**: RequestService.decide -> lock listing -> check remaining qty -> reserve -> create PickupSchedule -> if delivery needed, DeliveryService.open_task -> notify NGO (and volunteers on task open).
- **Claim flow**: DeliveryService.claim -> lock task -> if still Open, assign and notify donor and NGO; otherwise 409.
- **Receipt flow**: RequestService.confirm_receipt -> request Completed -> listing and task finalized -> history becomes visible.
- **Expiry flow**: APScheduler (every minute) -> ExpiryService.run_expiry_sweep, each sweep in its own transaction and idempotent.
- **Notifications**: written in the same transaction as the triggering change; clients poll every 30-60 s.
