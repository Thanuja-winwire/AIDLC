# Services

## Service Definitions
| Service | Responsibility | Collaborators |
|---|---|---|
| AuthService | Registration, credential check, JWT issue | UserRepository, PasswordEncoder, JwtService |
| UserService | User and role management | UserRepository |
| ProductService | Product lifecycle and ownership | ProductRepository, WarrantyService, AccessPolicy |
| WarrantyService | Pure warranty calculations (no persistence) | none |
| ServiceRequestService | Request submission and lifecycle actions; writes StatusHistory on every change | ServiceRequestRepository, StatusHistoryRepository, ProductRepository, UserRepository, WarrantyService, AccessPolicy |
| PartUsageService | Parts log | PartUsageRepository, ServiceRequestRepository, AccessPolicy |
| RepairNoteService | Repair notes | RepairNoteRepository, ServiceRequestRepository, AccessPolicy |
| ServiceHistoryService | Read-only aggregation | ServiceRequestRepository, StatusHistoryRepository, PartUsageRepository, RepairNoteRepository, AccessPolicy |
| AccessPolicy | Role and ownership checks | current security principal |

## Orchestration
- **Submit request**: ServiceRequestService loads product, AccessPolicy checks ownership, WarrantyService determines in/out of warranty, saves request with status SUBMITTED, writes StatusHistory.
- **Lifecycle actions** (one endpoint each): each validates the allowed transition and caller role, updates the request, writes StatusHistory in the same transaction.
  - assign: SUBMITTED -> ASSIGNED (Admin)
  - schedule: ASSIGNED -> SCHEDULED (Admin)
  - start: SCHEDULED -> IN_PROGRESS (assigned Technician)
  - complete: IN_PROGRESS -> COMPLETED (assigned Technician or Admin)
  - cancel: any non-final state -> CANCELLED (owner before IN_PROGRESS, or Admin)
- **Service history**: derived on read by merging requests, status entries, parts and notes in chronological order. No separate history table.
- **Transactions**: service methods that change state are `@Transactional`.
- **Errors**: services throw typed exceptions; GlobalExceptionHandler converts them to the consistent JSON error body.
