# User Stories: Laundry Management Application

Organised by persona (Customer, Staff, Admin, Delivery Partner). Every FR1-FR8 is covered.

## Customer

### US-01: Register and log in (FR1)
As a Customer, I want to register an account and log in, so that I can place and track my laundry orders.
Persona: Anita (Customer)

#### Requirements
- Registration form collects name, email, phone, address and password.
- Email must be unique; password is stored hashed.
- Login with email and password returns a token. The Customer role can only access Customer features.

#### Target outcome
A visitor can create a Customer account and sign in to a Customer home view.

#### Acceptance Criteria
- **AC1**: Given a visitor with a new email, When they submit valid registration details, Then a Customer account is created and they can log in.
- **AC2**: Given an email that is already registered, When a visitor registers with it, Then the API returns 409 and no account is created.
- **AC3**: Given a wrong password, When a user logs in, Then the API returns 401.

#### Definition of Done
- [ ] All acceptance criteria pass as automated tests
- [ ] Code reviewed and merged
- [ ] Auth endpoints documented in the OpenAPI docs

### US-02: Place an order with pickup and delivery slots (FR3, FR4)
As a Customer, I want to place an order with services, quantities and pickup and delivery slots, so that my laundry is collected and returned when it suits me.
Persona: Anita (Customer)

#### Requirements
- Customer selects one or more active services with quantities; the total is computed from current prices.
- Customer chooses a pickup slot and a delivery slot (date plus time window); the delivery slot must be after the pickup slot.
- The order is created with status Placed and an initial status history entry.

#### Target outcome
A customer can submit an order and see it with its computed total and chosen slots.

#### Acceptance Criteria
- **AC1**: Given active services priced 50 and 30, When the customer orders 2 of the first and 1 of the second, Then the order total is 130 and its status is Placed.
- **AC2**: Given a delivery slot earlier than the pickup slot, When the customer submits the order, Then the API returns 400 and no order is created.
- **AC3**: Given an inactive service, When it is included in an order, Then the API returns 400.

#### Definition of Done
- [ ] All acceptance criteria pass as automated tests
- [ ] Code reviewed and merged
- [ ] Order endpoints documented in the OpenAPI docs

### US-03: Track, cancel and view payments on my orders (FR3, FR6)
As a Customer, I want to see my orders with their status and payments and cancel while still Placed, so that I know where my laundry is and what I owe.
Persona: Anita (Customer)

#### Requirements
- Customer sees only their own orders, with current status, status history, payment state (Unpaid, Partially Paid, Paid) and payment history.
- Customer can cancel an order only while its status is Placed.

#### Target outcome
A customer can follow an order from Placed to Delivered and cancel it early if needed.

#### Acceptance Criteria
- **AC1**: Given a customer with two orders and another customer with one, When the first customer lists orders, Then only their two orders are returned.
- **AC2**: Given an order with status Placed, When the customer cancels it, Then its status becomes Cancelled.
- **AC3**: Given an order with status In Process, When the customer tries to cancel it, Then the API returns 409 and the status is unchanged.

#### Definition of Done
- [ ] All acceptance criteria pass as automated tests
- [ ] Code reviewed and merged
- [ ] Order detail view shows empty, loading and error states

### US-04: Submit feedback on a delivered order (FR7)
As a Customer, I want to rate and comment on a delivered order, so that the laundry can improve its service.
Persona: Anita (Customer)

#### Requirements
- Rating is an integer from 1 to 5, with an optional comment.
- Feedback is allowed only for the customer's own order with status Delivered, once per order.

#### Target outcome
A customer can leave one rating and comment per delivered order.

#### Acceptance Criteria
- **AC1**: Given a Delivered order, When the customer submits rating 4 with a comment, Then the feedback is saved and linked to the order.
- **AC2**: Given an order that is not Delivered, When the customer submits feedback, Then the API returns 409.
- **AC3**: Given an order that already has feedback, When the customer submits again, Then the API returns 409.

#### Definition of Done
- [ ] All acceptance criteria pass as automated tests
- [ ] Code reviewed and merged
- [ ] Rating range validation documented in the API reference

## Staff

### US-05: Create and manage orders, status and schedules (FR3, FR4)
As a Staff member, I want to create orders for customers, update their status and reschedule slots, so that every order moves through the workflow.
Persona: Rahul (Staff)

#### Requirements
- Staff can register a customer and create an order on their behalf.
- Staff can set status along Placed, Picked Up, In Process, Ready, Out for Delivery, Delivered, or Cancelled. Each change is recorded in the status history with user and time.
- Staff can change the pickup and delivery slots of an order that is not Delivered or Cancelled.

#### Target outcome
Staff can handle orders end to end, with a full status history.

#### Acceptance Criteria
- **AC1**: Given an order in Placed, When staff set its status to Picked Up, Then the status changes and a history entry is recorded with the staff user.
- **AC2**: Given an order in Delivered, When staff try to set it to In Process, Then the API returns 409.
- **AC3**: Given an open order, When staff change the delivery slot, Then the new slot is saved and visible to the customer.

#### Definition of Done
- [ ] All acceptance criteria pass as automated tests
- [ ] Code reviewed and merged
- [ ] Allowed status transitions documented

### US-06: Record payments and assign delivery partners (FR5, FR6)
As a Staff member, I want to record payments and assign delivery partners to pickup and delivery tasks, so that billing is accurate and every task has an owner.
Persona: Rahul (Staff)

#### Requirements
- A payment has amount, method (cash, UPI or card), date and a reference note; the amount must be greater than 0.
- Order payment state is derived from total payments: Unpaid (0), Partially Paid (less than total), Paid (equal to or more than total).
- Staff can assign an active Delivery Partner to the pickup task and the delivery task of an order, and can reassign.

#### Target outcome
Orders show an accurate payment state, and each pickup and delivery task has an assigned partner.

#### Acceptance Criteria
- **AC1**: Given an order totalling 130, When staff record a payment of 50 by cash, Then the payment state is Partially Paid.
- **AC2**: Given an order totalling 130 with 50 paid, When staff record 80 by UPI, Then the payment state is Paid.
- **AC3**: Given an order, When staff assign a Delivery Partner to its pickup task, Then the task appears in that partner's task list. Given a user who is not a Delivery Partner, Then the API returns 400.

#### Definition of Done
- [ ] All acceptance criteria pass as automated tests
- [ ] Code reviewed and merged
- [ ] Payment and assignment endpoints documented in the OpenAPI docs

## Admin

### US-07: Manage services and pricing (FR2)
As an Admin, I want to create, edit and deactivate services with prices, so that customers can order at current rates.
Persona: Priya (Admin)

#### Requirements
- A service has a name, a unit (per item or per kg), a price greater than or equal to 0, and an active flag.
- Only Admin can create, update or deactivate services; all roles can read active services.
- Price changes do not alter the totals of existing orders.

#### Target outcome
Admin maintains the service catalog that customers and staff order from.

#### Acceptance Criteria
- **AC1**: Given an Admin, When they create a service "Wash" at 50 per kg, Then it appears in the active catalog.
- **AC2**: Given a Staff or Customer user, When they try to create a service, Then the API returns 403.
- **AC3**: Given an existing order, When Admin changes the price of a service on it, Then that order's total stays unchanged.

#### Definition of Done
- [ ] All acceptance criteria pass as automated tests
- [ ] Code reviewed and merged
- [ ] Catalog management screen has empty and error states

### US-08: Manage staff and delivery partner accounts (FR1)
As an Admin, I want to create and deactivate Staff and Delivery Partner accounts, so that only authorised people operate the system.
Persona: Priya (Admin)

#### Requirements
- Admin creates users with role Staff or Delivery Partner (name, email, phone, temporary password).
- Admin can deactivate a user; a deactivated user cannot log in.
- Only Admin can access user management.

#### Target outcome
Admin controls who works in the system and in which role.

#### Acceptance Criteria
- **AC1**: Given an Admin, When they create a Delivery Partner account, Then that user can log in with the Delivery Partner role.
- **AC2**: Given a deactivated user, When they try to log in, Then the API returns 401.
- **AC3**: Given a Staff user, When they call the user management API, Then it returns 403.

#### Definition of Done
- [ ] All acceptance criteria pass as automated tests
- [ ] Code reviewed and merged
- [ ] Role enforcement documented in the API reference

### US-09: View the dashboard and feedback (FR7, FR8)
As an Admin, I want a dashboard of order counts, revenue and ratings, plus access to all feedback, so that I can monitor the business.
Persona: Priya (Admin)

#### Requirements
- The dashboard shows the count of orders per status, total revenue collected (sum of payments) and average rating.
- Admin and Staff can list all feedback with order reference, rating and comment.
- Each role lands on a role-appropriate home view.

#### Target outcome
Admin sees business health at a glance and can read customer feedback.

#### Acceptance Criteria
- **AC1**: Given 2 Placed and 1 Delivered orders, When Admin opens the dashboard, Then the counts show Placed 2 and Delivered 1.
- **AC2**: Given payments of 50 and 80 and ratings of 4 and 5, When Admin opens the dashboard, Then revenue shows 130 and the average rating shows 4.5.
- **AC3**: Given a Customer user, When they request the dashboard statistics, Then the API returns 403.

#### Definition of Done
- [ ] All acceptance criteria pass as automated tests
- [ ] Code reviewed and merged
- [ ] Dashboard has loading, empty and error states

## Delivery Partner

### US-10: Handle assigned pickups and deliveries (FR5)
As a Delivery Partner, I want to see my assigned tasks and mark them completed, so that order status stays accurate.
Persona: Imran (Delivery Partner)

#### Requirements
- The partner sees only tasks assigned to them, with customer name, address, phone and slot.
- Completing a pickup task sets the order status to Picked Up; completing a delivery task sets it to Delivered.
- A partner cannot complete a task assigned to someone else.

#### Target outcome
A delivery partner can work through their list and each completion updates the order.

#### Acceptance Criteria
- **AC1**: Given two partners with one task each, When the first lists tasks, Then only their own task is returned.
- **AC2**: Given an assigned pickup task, When the partner marks it completed, Then the order status becomes Picked Up.
- **AC3**: Given a task assigned to another partner, When this partner tries to complete it, Then the API returns 403.

#### Definition of Done
- [ ] All acceptance criteria pass as automated tests
- [ ] Code reviewed and merged
- [ ] Task list has empty, loading and error states
