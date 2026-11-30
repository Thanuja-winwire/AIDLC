# Component Dependencies

## Dependency Matrix (row depends on column)
| | Repos | WarrantyService | AccessPolicy | JwtService | Other services |
|---|---|---|---|---|---|
| AuthService | User | | | X | |
| UserService | User | | | | |
| ProductService | Product | X | X | | |
| ServiceRequestService | Request, Status, Product, User | X | X | | |
| PartUsageService | Part, Request | | X | | |
| RepairNoteService | Note, Request | | X | | |
| ServiceHistoryService | Request, Status, Part, Note | | X | | |
| Controllers | | | | | their own service only |

Rules: controller -> service -> repository only; no service calls a controller; no circular service dependencies; WarrantyService has no dependencies.

## Communication
- Browser (React) -> REST/JSON over HTTP with `Authorization: Bearer <JWT>` -> Spring Boot -> JPA -> PostgreSQL.
- In local dev, the frontend uses a dev proxy (or CORS) to reach the backend.

## Data Flow
```
React page -> React Query hook -> ApiClient (axios + token)
   -> JwtAuthFilter -> Controller -> Service (+AccessPolicy)
   -> Repository -> PostgreSQL
   <- DTO <- JSON (errors via GlobalExceptionHandler)
```

```mermaid
flowchart LR
  UI[React UI] --> RQ[React Query hooks]
  RQ --> API[ApiClient]
  API --> F[JwtAuthFilter]
  F --> C[Controllers]
  C --> S[Services]
  S --> AP[AccessPolicy]
  S --> R[Repositories]
  R --> DB[(PostgreSQL)]
```
