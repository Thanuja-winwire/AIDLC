# Specification: Warranty & Service Management Platform

Workflow type: Simple. Derived from the original request and the approved requirement-verification-questions.md.

## 1. Overview
A web platform for registering purchased products, tracking warranty periods, submitting service requests, assigning technicians, scheduling repairs, logging replacement parts and keeping service history.

## 2. Technology Stack
- Backend: Java (Spring Boot), REST API, JWT authentication
- Frontend: React
- Database: PostgreSQL

## 3. Roles
| Role | Capabilities |
|---|---|
| Customer | Register/manage own products, view warranty status, submit service requests, track request status, view own service history |
| Technician | View assigned requests and schedule, update status, log replacement parts, add repair notes |
| Admin | Manage users and roles, view all products/requests, assign technician, set repair date, manage all records, view full history |

## 4. Functional Requirements
- FR-1 Authentication: register/login, role-based access control (Admin, Customer, Technician).
- FR-2 Product registration: customer registers a product (name, model, serial number, purchase date, purchase price/retailer optional, warranty duration in months). Warranty expiry date is computed from purchase date plus duration.
- FR-3 Warranty tracking: each product shows warranty status (Active / Expired) and days remaining; warranty period can be edited by Admin.
- FR-4 Service requests: customer submits a request against own product (issue description, priority). System flags whether the product is in or out of warranty at submission time.
- FR-5 Technician assignment and scheduling: Admin manually assigns a technician and sets the repair date/time. Customer and technician see the schedule.
- FR-6 Request lifecycle: Submitted -> Assigned -> Scheduled -> In Progress -> Completed (or Cancelled). Status changes are role-restricted and recorded with a timestamp.
- FR-7 Replacement parts: a simple log per service request (part name, part number, quantity, cost), added by technician or admin. No catalog or stock levels.
- FR-8 Service history: per product and per customer, a chronological record of requests, status changes, technician, repair dates, parts used and notes.
- FR-9 Admin management: user listing, role assignment, technician list, overview of all requests with filters by status, technician and date.
- FR-10 Notifications: none. Status is shown in-app only.

## 5. Data Model (high level)
User, Product, ServiceRequest, StatusHistory entry, PartUsage (per request).
- User 1..* Product; Product 1..* ServiceRequest; ServiceRequest 0..1 Technician (User); ServiceRequest 1..* PartUsage and StatusHistory.

## 6. Non-Functional Requirements
- Security: password hashing (BCrypt), JWT, server-side role checks, customers can access only their own data.
- Validation: input validation on all APIs; consistent error responses.
- UI: responsive, polished, consistent design with designed empty, loading and error states.
- Testing: unit tests for warranty calculation, lifecycle rules and access control.
- Single deployable backend and single frontend; scale is small to moderate.

## 7. Out of Scope
Notifications (email or in-app), automatic technician assignment, parts catalog and stock management, payments, invoicing, mobile apps.

## 8. Assumptions
- Admin accounts are seeded; customers self-register; admin creates or promotes technician accounts.
- One technician per service request.
