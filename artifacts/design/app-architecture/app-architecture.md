# Application Architecture: Warranty & Service Management Platform

Single unit: Spring Boot REST backend, React frontend, PostgreSQL. Sources: specs.md, stories.md, unit-of-work.md, app-architecture-plan.md.

## Decisions (from the approved plan)
1. Backend layered by type: controller, service, repository, domain, security.
2. One REST endpoint per lifecycle action (assign, schedule, start, complete, cancel).
3. Service history derived on read; no history table.
4. Frontend: React Router, React Query, auth context.
5. Errors: consistent JSON body via global exception handler.

## Structure
```
code/backend/src/main/java/.../
  controller/  service/  repository/  domain/  dto/  security/  exception/
code/frontend/src/
  pages/  components/  api/  hooks/  auth/
```

## Components
Controllers: Auth, User, Product, ServiceRequest, PartUsage, RepairNote, ServiceHistory. Services: Auth, User, Product, Warranty, ServiceRequest, PartUsage, RepairNote, ServiceHistory, AccessPolicy. Repositories: User, Product, ServiceRequest, StatusHistory, PartUsage, RepairNote. Security: JwtService, JwtAuthFilter, SecurityConfig, AdminSeeder. See components.md.

## REST Surface
| Method and path | Role |
|---|---|
| POST /api/auth/register, /login; GET /api/auth/me | public / any |
| GET /api/users, POST /api/users (technician), PUT /api/users/{id}/role, GET /api/users/technicians | Admin |
| GET/POST /api/products, GET/PUT/DELETE /api/products/{id}, PUT /api/products/{id}/warranty | Customer (own), Admin |
| POST /api/service-requests, GET /api/service-requests, GET /api/service-requests/{id} | Customer, Technician (assigned), Admin |
| POST /api/service-requests/{id}/assign, /schedule | Admin |
| POST /api/service-requests/{id}/start | Technician |
| POST /api/service-requests/{id}/complete | Technician, Admin |
| POST /api/service-requests/{id}/cancel | Customer (owner), Admin |
| GET/POST /api/service-requests/{id}/parts, DELETE .../parts/{partId} | Technician, Admin (read: all with access) |
| GET/POST /api/service-requests/{id}/notes | Technician, Admin (read: all with access) |
| GET /api/products/{id}/history, GET /api/history/me | owner, Admin |

## Cross-Cutting
- Security: BCrypt, stateless JWT, method-level role checks plus AccessPolicy ownership checks.
- Validation: Bean Validation on DTOs; ErrorResponse `{code, message, fieldErrors, timestamp}`.
- Status changes always write a StatusHistory row in the same transaction.

## Story Coverage
All 13 stories (FR-1 to FR-9) map to the components above: auth, products and warranty, requests and lifecycle, parts and notes, history, admin overview. FR-10 (notifications) is intentionally absent.

## Details
components.md, component-methods.md, services.md, component-dependency.md.
