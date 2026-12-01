# Specification: Surplus Food Donation Platform

## 1. Overview
A responsive web platform connecting restaurants and grocery stores (donors), NGOs (recipients), and volunteers (couriers) to reduce food waste. It manages surplus food listings, donation requests, pickup schedules, availability, delivery assignments, expiry tracking, and donation history.

## 2. Decisions (from clarification)
- Platform: responsive web application
- Stack: React frontend, Python FastAPI backend, PostgreSQL
- Delivery: volunteers claim open delivery tasks themselves
- Auth: email/password with four roles: Donor (restaurant/grocery), NGO, Volunteer, Admin
- Workflow type: Simple

## 3. Roles
| Role | Capabilities |
|---|---|
| Donor | Create/edit/withdraw surplus listings, approve/decline requests, set pickup windows, view donation history |
| NGO | Browse available listings, request donations, confirm receipt, view received history |
| Volunteer | View open delivery tasks, claim, update status (picked up, delivered), view delivery history |
| Admin | Manage users (approve/deactivate), view all listings, requests, deliveries, and reports |

## 4. Functional Requirements
- FR1 Registration/login: email and password, role selected at signup; admin approves donor and NGO accounts.
- FR2 Surplus listings: title, food category, quantity and unit, description, expiry date/time, pickup address, pickup window, dietary/allergen notes. Statuses: Available, Reserved, Picked Up, Delivered, Expired, Withdrawn.
- FR3 Food availability: listings show remaining quantity; partial requests reduce it; a listing is hidden from browsing once the quantity is 0 or it has expired.
- FR4 Expiry tracking: a background job marks listings Expired after the expiry time; donors and NGOs see "expiring soon" indicators; expired food cannot be requested.
- FR5 Donation requests: an NGO requests a quantity from a listing; the donor approves or declines; approval reserves the quantity.
- FR6 Pickup scheduling: on approval, a pickup time within the donor's pickup window is agreed and recorded. The NGO may choose self-pickup or request volunteer delivery.
- FR7 Delivery assignments: an approved request needing delivery creates an open delivery task. Volunteers claim it (first claim wins, no double-claiming), then mark Picked Up and Delivered. The NGO confirms receipt.
- FR8 Notifications: in-app notifications for request, approval, claim, and status changes (email optional/future).
- FR9 Donation history: every role sees its own history with filters (date, status, category). Admin sees all history and summary totals (donations count, quantity).
- FR10 Admin dashboard: user management and platform-wide overview.

## 5. Core Entities
User, OrganizationProfile (donor/NGO), Listing, DonationRequest, PickupSchedule, DeliveryTask, Notification, HistoryRecord (derived from completed requests).

## 6. Key Workflows
1. Donor posts listing, then NGO requests it, then donor approves and schedules pickup.
2. If delivery is needed, a task opens, a volunteer claims it, picks up, delivers, and the NGO confirms receipt.
3. Expiry job marks overdue listings Expired; unclaimed or expired requests are closed automatically.

## 7. Non-Functional Requirements
- Responsive, accessible UI with a polished, consistent design system.
- JWT-based authentication, password hashing, role-based authorization on every endpoint.
- Input validation; concurrency-safe claiming and quantity reservation (transactions/row locks).
- Typical page responses under 500 ms at small to moderate scale.
- REST JSON API with OpenAPI docs; PostgreSQL migrations.
- Timestamps stored in UTC.

## 8. Out of Scope (initial release)
Native mobile apps, payments, real-time GPS tracking, email/SMS delivery, route optimization, NGO-assigned volunteers.

## 9. Assumptions
- Single-region deployment; a single-unit codebase (frontend + backend).
- Food safety compliance is the donor's responsibility; the platform shows disclaimers.
