# Unit Dependencies

Single unit: no inter-unit dependencies.

| Unit | Depends on |
|---|---|
| warranty-service-platform | None (external: PostgreSQL) |

Internal module dependencies:
| Module | Depends on |
|---|---|
| Auth & Users | none |
| Products & Warranty | Auth & Users |
| Service Requests | Products & Warranty, Auth & Users |
| Parts & Notes | Service Requests |
| Service History | Service Requests, Parts & Notes |
| Admin Overview | all modules |
