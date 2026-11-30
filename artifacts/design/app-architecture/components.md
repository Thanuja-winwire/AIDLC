# Components

Backend is layered by type (controller, service, repository, domain, security, exception). Frontend is React with React Router, React Query and an auth context.

## Backend

### Controllers (REST, `/api`)
| Component | Purpose | Base path |
|---|---|---|
| AuthController | Register, login, current user | `/api/auth` |
| UserController | Admin user listing, role assignment, technician list | `/api/users` |
| ProductController | Product CRUD (own for customer; all for admin), warranty status | `/api/products` |
| ServiceRequestController | Submit, list, view, and lifecycle actions (assign, schedule, start, complete, cancel) | `/api/service-requests` |
| PartUsageController | Log and list replacement parts per request | `/api/service-requests/{id}/parts` |
| RepairNoteController | Add and list repair notes per request | `/api/service-requests/{id}/notes` |
| ServiceHistoryController | Per-product and per-customer history | `/api/products/{id}/history`, `/api/history/me` |
| GlobalExceptionHandler | Consistent JSON error body (code, message, fieldErrors) | cross-cutting |

### Services
AuthService, UserService, ProductService, WarrantyService, ServiceRequestService, PartUsageService, RepairNoteService, ServiceHistoryService, AccessPolicy (ownership and role checks).

### Repositories (Spring Data JPA)
UserRepository, ProductRepository, ServiceRequestRepository, StatusHistoryRepository, PartUsageRepository, RepairNoteRepository.

### Domain
User, Role (enum), Product, ServiceRequest, RequestStatus (enum), Priority (enum), StatusHistory, PartUsage, RepairNote. DTOs live in a `dto` package.

### Security
JwtService (issue/validate), JwtAuthFilter, SecurityConfig (stateless, method security), PasswordEncoder (BCrypt), AdminSeeder (seeds admin).

## Frontend
| Component | Purpose |
|---|---|
| AuthContext / ProtectedRoute | Holds token and user, role-based route guarding |
| ApiClient (axios) | Base URL, token header, error normalization |
| Query hooks | React Query hooks per resource (products, requests, parts, history, users) |
| Pages | Login, Register, Customer Dashboard, Products, Product Detail (warranty and history), New Request, Request Detail, Technician Schedule, Admin Requests, Admin Users |
| Shared UI | Layout/nav, StatusBadge, WarrantyBadge, EmptyState, LoadingSkeleton, ErrorPanel, forms |

## Responsibilities Summary
- Controllers: HTTP mapping, validation, DTO conversion only.
- Services: business rules and transactions.
- Repositories: persistence only.
- AccessPolicy: single place for role and ownership decisions.
