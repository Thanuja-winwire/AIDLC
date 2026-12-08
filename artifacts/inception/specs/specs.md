# Specification: Laundry Management Application

## 1. Overview
A web application to manage customer registrations, laundry orders, pickup and delivery schedules, service pricing, order status, payments, customer feedback, and delivery assignments. Workflow type: Simple. Greenfield.

## 2. Decisions (from clarifying questions)
| Topic | Decision |
|---|---|
| Stack | React frontend + Python FastAPI backend + SQLite (dev) / PostgreSQL (prod-capable) |
| Payments | Recorded manually by staff (cash / UPI / card); no online gateway |
| Delivery assignment | Admin/Staff manually assign a delivery partner; status visible in-app only; no email/SMS |
| Security extension | Not enabled (standard good practice still applies: hashed passwords, token auth, role checks) |

## 3. Roles
- **Admin**: manages users/staff/delivery partners, service catalog and pricing, views all orders, payments, feedback and reports.
- **Staff**: registers customers, creates and manages orders, updates order status, records payments, assigns delivery partners.
- **Delivery Partner**: views assigned pickups/deliveries, updates delivery status.
- **Customer**: self-registers, places orders, chooses pickup/delivery slots, tracks status, views payments, submits feedback.

## 4. Functional Requirements
### FR1 Authentication and Users
- Login with email and password; role-based access control for the four roles.
- Customers can self-register; Admin creates Staff and Delivery Partner accounts.
- Customer profile: name, email, phone, address.

### FR2 Service Catalog and Pricing
- Admin CRUD for services (e.g., wash, dry clean, iron) with a per-unit price (per item or per kg) and active flag.

### FR3 Orders
- Customer or Staff creates an order with one or more line items (service, quantity); total is computed from current prices.
- Order stores pickup slot (date/time window) and delivery slot.
- Order status lifecycle: Placed, Picked Up, In Process, Ready, Out for Delivery, Delivered, Cancelled.
- Status changes by Staff/Admin (and Delivery Partner for pickup/delivery steps); history of status changes retained.
- Customer can view own orders and status; can cancel while Placed.

### FR4 Pickup and Delivery Scheduling
- Schedules defined per order (pickup and delivery date plus time slot).
- Staff/Admin can reschedule.

### FR5 Delivery Assignments
- Admin/Staff manually assign a Delivery Partner to a pickup and/or delivery task.
- Delivery Partner sees own assigned tasks and marks them completed (updates order status).

### FR6 Payments
- Staff/Admin record a payment against an order: amount, method (cash/UPI/card), date, reference note.
- Order payment state: Unpaid, Partially Paid, Paid. Customer can view payment status/history.

### FR7 Feedback
- Customer can submit a rating (1-5) and comment for a Delivered order (one per order).
- Admin/Staff can view all feedback.

### FR8 Dashboard
- Admin: counts of orders by status, revenue collected, average rating.
- Each role sees a role-appropriate home view.

## 5. Non-Functional Requirements
- Responsive, polished UI with consistent styling, empty/loading/error states.
- Passwords hashed; JWT-based authentication; server-side role enforcement on every endpoint.
- Input validation on all APIs; REST JSON API with OpenAPI docs (FastAPI).
- Runs locally with simple setup (SQLite default); automated backend tests for core flows.

## 6. Out of Scope
Online payment gateway, email/SMS/push notifications, automatic delivery assignment, route optimization, multi-branch support.

## 7. Assumptions
- Single laundry business (single tenant); single currency.
- Time slots are free-form date plus window selections, not capacity-managed.
