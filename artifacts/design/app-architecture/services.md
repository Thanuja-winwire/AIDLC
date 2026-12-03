# Services (orchestration)

| Service | Responsibility | Collaborates with |
|---|---|---|
| AuthService | Credential check, JWT issue/verify, role guard | Users repo |
| OrderService | Creates orders (validates services/slots, snapshots prices, writes initial status history and delivery tasks), reschedule, cancel | Catalog, Slots, Status, Assignments |
| StatusService | Enforces allowed transitions and per-role permission, appends history, keeps delivery task status in sync (picked up / delivered) | Orders, Assignments |
| AssignmentService | Manual partner assignment, partner task visibility, partner updates routed through StatusService | Orders, Status |
| PaymentService | Records payments, rejects overpayment, recomputes payment state | Orders |
| FeedbackService | Validates order is Delivered and has no feedback yet | Orders |
| CatalogService / SlotService / CustomerService / UserService | CRUD and validation | - |

Pattern: routers are thin (parse, auth guard, call service); services hold rules and own DB transactions; one commit per request.
