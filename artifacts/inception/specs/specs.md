# Specification: Laundry Management Application

Workflow type: Simple | Version: 1

## 1. Overview
A web application to manage customer registrations, laundry orders, pickup/delivery scheduling, service pricing, order status, payments, customer feedback, and delivery assignments, with four roles: Admin, Staff, Delivery Partner, Customer.

## 2. Technology Decisions (from approved answers)
- Backend: Python (FastAPI)
- Frontend: React
- Database: SQLite (dev) / PostgreSQL (production-capable)
- Auth: email/password login with role-based access control (JWT)
- Payments: recorded manually by staff (cash/card/UPI); no online gateway
- Delivery: Admin/Staff manually assign a delivery partner; customers choose a time slot
- Notifications: none; status visible in-app only

## 3. Roles and Permissions
| Role | Capabilities |
|---|---|
| Admin | Manage all users and roles, service catalog and pricing, view all orders/payments/feedback/assignments, reports overview |
| Staff | Register customers, create/update orders, update order status, record payments, assign delivery partners, view feedback |
| Delivery Partner | View own assigned pickups/deliveries, update job status (picked up, delivered) |
| Customer | Self-register, log in, place orders, choose pickup/delivery slots, track order status, view payments, submit feedback |

## 4. Functional Requirements
### FR-1 Authentication and Users
- Customers self-register (name, email, phone, address, password); Admin creates Staff and Delivery Partner accounts.
- Login with email/password; endpoints and screens restricted by role.
- Admin can activate/deactivate users.

### FR-2 Customer Management
- Staff/Admin can register, view, search, and edit customer profiles.
- Customer can view and edit own profile.

### FR-3 Service Catalog and Pricing
- Admin manages services (e.g., wash, dry clean, iron) with name, unit (per kg/per item), price, active flag.
- Price changes do not alter existing orders (price captured at order time).

### FR-4 Orders
- Customer or Staff creates an order with one or more line items (service, quantity); total is computed from prices.
- Order has unique ID, customer, items, total, created date, pickup and delivery slot.
- Customers see only their own orders; Staff/Admin see all.

### FR-5 Order Status
- Status flow: Placed -> Picked Up -> Processing -> Ready -> Out for Delivery -> Delivered; Cancelled allowed before Processing.
- Staff/Admin update status; Delivery Partner updates pickup/delivery steps for assigned jobs.
- Status history (who, when) is stored and visible to the customer.

### FR-6 Pickup and Delivery Scheduling
- Customer chooses pickup date/time slot and delivery date/time slot from predefined slots (Admin-configurable slot list).
- Staff/Admin may reschedule.

### FR-7 Delivery Assignment
- Staff/Admin manually assign a Delivery Partner to a pickup and/or delivery task.
- Delivery Partner sees a list of assigned tasks with customer address, phone, and slot.

### FR-8 Payments
- Staff/Admin record payment per order: amount, method (cash/card/UPI), date, reference note.
- Order payment state: Unpaid, Partially Paid, Paid. Customer can view payment status and history.

### FR-9 Customer Feedback
- Customer can submit a rating (1-5) and comment for a Delivered order (one per order).
- Staff/Admin can view all feedback.

## 5. Non-Functional Requirements
- Passwords hashed (bcrypt); JWT sessions with expiry; server-side role checks on every endpoint.
- Input validation on all APIs; consistent error responses.
- Responsive, professionally styled React UI with designed empty/loading/error states.
- Simple deployment: single backend + frontend, SQLite default, PostgreSQL via config.
- Automated tests for core API flows (auth, orders, status, payments).

## 6. Out of Scope
Online payment gateway, SMS/email notifications, auto-assignment, real-time GPS tracking, mobile native apps.

## 7. Key Entities
User (with role), Customer profile, Service, Order, OrderItem, OrderStatusHistory, TimeSlot, DeliveryTask, Payment, Feedback.
