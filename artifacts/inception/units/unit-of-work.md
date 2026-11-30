# Unit of Work

## Unit: warranty-service-platform (single unit)
A monolithic application: Spring Boot REST backend + React frontend + PostgreSQL. Single deployable system with logical modules.

## Modules
| Module | Responsibility |
|---|---|
| Auth & Users | Registration, login, roles (Admin, Customer, Technician), user/role management |
| Products & Warranty | Product registration, expiry computation, warranty status |
| Service Requests | Submission, assignment, scheduling, status workflow, cancellation |
| Parts & Notes | Replacement parts log and repair notes per request |
| Service History | Chronological per-product history view |
| Admin Overview | Filtering and management across all records |

## Code Organization (greenfield)
```
code/
  backend/   Spring Boot (controller, service, repository, domain, security packages)
  frontend/  React app (pages, components, api client, auth context)
```
Frontend and backend are separate folders of the same unit, sharing one REST contract.
