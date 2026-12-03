# User Stories (Persona-based)

Common Definition of Done items apply to every story (listed per story below).

## Admin stories

### US-01: Manage users and roles (FR-1)
As an Admin, I want to create Staff and Delivery Partner accounts and activate or deactivate users, so that only authorised people access the system.
Persona: Admin

#### Requirements
- Admin creates users with role Staff or Delivery Partner (name, email, phone, password).
- Admin can activate/deactivate any user; deactivated users cannot log in.
- User management endpoints are restricted to Admin server-side.

#### Target outcome
Admin controls who can access the system and with which role.

#### Acceptance Criteria
- **AC1**: Given I am logged in as Admin, When I create a user with role Staff, Then that user can log in and receives role Staff.
- **AC2**: Given an active user, When I deactivate them, Then their login returns 401/403.
- **AC3**: Given a non-Admin user, When they call a user management endpoint, Then the API returns 403.

#### Definition of Done
- [ ] All acceptance criteria pass as automated tests
- [ ] Code reviewed and merged
- [ ] Role check enforced server-side

### US-02: Manage service catalog and pricing (FR-3)
As an Admin, I want to add and edit services with unit and price, so that orders use correct pricing.
Persona: Admin

#### Requirements
- Service has name, unit (per kg or per item), price, active flag.
- Price is captured on order items at order time.
- Price must be a positive number.

#### Target outcome
Admin maintains a priced catalog without affecting existing orders.

#### Acceptance Criteria
- **AC1**: Given name "Wash", unit "kg" and price 50, When I save, Then the service appears in the catalog.
- **AC2**: Given an existing order, When I change a service price, Then that order's total is unchanged.
- **AC3**: Given a price of -5 or empty, When I save, Then the API returns 400.
- **AC4**: Given a service marked inactive, When a customer lists selectable services, Then it is not returned.

#### Definition of Done
- [ ] All acceptance criteria pass as automated tests
- [ ] Code reviewed and merged
- [ ] Catalog screen has empty, loading and error states

### US-03: Configure time slots (FR-6)
As an Admin, I want to manage pickup and delivery time slots, so that customers choose from valid options.
Persona: Admin

#### Requirements
- Slot has label, start time, end time, active flag.
- Only active slots are offered to customers.

#### Target outcome
Admin defines the slots customers can book.

#### Acceptance Criteria
- **AC1**: Given a new slot "09:00-11:00", When I add it, Then it appears in the slot list offered to customers.
- **AC2**: Given an active slot, When I deactivate it, Then it is no longer offered for new orders.
- **AC3**: Given an order already using that slot, When the slot is deactivated, Then the order keeps its slot.

#### Definition of Done
- [ ] All acceptance criteria pass as automated tests
- [ ] Code reviewed and merged
- [ ] Admin slot screen implemented

### US-04: View all operations (FR-4, FR-8)
As an Admin, I want to view all orders, payments and assignments, so that I can oversee the business.
Persona: Admin

#### Requirements
- Admin sees all orders with status, payment state and assigned partner.
- Orders can be filtered by status.

#### Target outcome
Admin has a full view of operations.

#### Acceptance Criteria
- **AC1**: Given orders from several customers, When I open the orders list, Then all are shown with status and payment state.
- **AC2**: Given filter status "Processing", When applied, Then only Processing orders are listed.
- **AC3**: Given no orders, When I open the list, Then an empty state is shown.

#### Definition of Done
- [ ] All acceptance criteria pass as automated tests
- [ ] Code reviewed and merged
- [ ] List supports loading and error states

### US-05: View customer feedback (FR-9)
As an Admin, I want to see all ratings and comments, so that I can monitor service quality.
Persona: Admin

#### Requirements
- Feedback list shows rating, comment, order ID, customer and date.
- Visible to Admin and Staff only.

#### Target outcome
Admin monitors customer satisfaction.

#### Acceptance Criteria
- **AC1**: Given submitted feedback, When I open the feedback list, Then rating, comment, order and customer are shown.
- **AC2**: Given no feedback, When I open the list, Then an empty state is shown.
- **AC3**: Given a Customer user, When they call the all-feedback endpoint, Then the API returns 403.

#### Definition of Done
- [ ] All acceptance criteria pass as automated tests
- [ ] Code reviewed and merged
- [ ] Role check enforced server-side

## Staff stories

### US-06: Register and manage customers (FR-2)
As Staff, I want to register, search and edit customers, so that walk-in customers are on record.
Persona: Staff

#### Requirements
- Staff registers customer with name, email, phone, address.
- Email must be unique.
- Search by name, phone or email.

#### Target outcome
Staff can maintain customer records quickly.

#### Acceptance Criteria
- **AC1**: Given valid details, When I register a customer, Then a profile is created and listed.
- **AC2**: Given an email already registered, When I register, Then the API returns 409 with a clear message.
- **AC3**: Given search term "987", When I search, Then customers whose phone contains "987" are listed.

#### Definition of Done
- [ ] All acceptance criteria pass as automated tests
- [ ] Code reviewed and merged
- [ ] Customer screens have empty and error states

### US-07: Create orders (FR-4)
As Staff, I want to create an order for a customer with line items, so that their laundry is tracked.
Persona: Staff

#### Requirements
- Order has customer, one or more items (service, quantity), unique ID, computed total, created date.
- Unit price is stored on each item at creation.

#### Target outcome
Staff can create priced orders on behalf of customers.

#### Acceptance Criteria
- **AC1**: Given a customer and 2 kg of Wash at 50, When I submit, Then an order with unique ID and total 100 is created with status Placed.
- **AC2**: Given no items, When I submit, Then the API returns 400.
- **AC3**: Given an inactive service, When I add it, Then the API returns 400.

#### Definition of Done
- [ ] All acceptance criteria pass as automated tests
- [ ] Code reviewed and merged
- [ ] Order form shows live total

### US-08: Update order status (FR-5)
As Staff, I want to advance an order's status, so that customers see progress.
Persona: Staff

#### Requirements
- Flow: Placed, Picked Up, Processing, Ready, Out for Delivery, Delivered; Cancelled allowed before Processing.
- Each change stores who and when.

#### Target outcome
Order status moves through a validated flow with history.

#### Acceptance Criteria
- **AC1**: Given an order at Placed, When I set Picked Up, Then status is saved with my user and timestamp in history.
- **AC2**: Given an order at Placed, When I set Delivered, Then the API returns 400.
- **AC3**: Given an order at Processing, When I cancel it, Then the API returns 400.

#### Definition of Done
- [ ] All acceptance criteria pass as automated tests
- [ ] Code reviewed and merged
- [ ] Status history stored

### US-09: Reschedule pickup and delivery (FR-6)
As Staff, I want to change an order's slots, so that I can handle customer requests.
Persona: Staff

#### Requirements
- Staff can change pickup and delivery slot/date until the order is Delivered.

#### Target outcome
Schedules can be adjusted after order creation.

#### Acceptance Criteria
- **AC1**: Given an order at Placed, When I choose a new active slot and date, Then the order shows the new schedule.
- **AC2**: Given an order at Delivered, When I reschedule, Then the API returns 400.
- **AC3**: Given an inactive slot, When I select it, Then the API returns 400.

#### Definition of Done
- [ ] All acceptance criteria pass as automated tests
- [ ] Code reviewed and merged
- [ ] Reschedule UI implemented

### US-10: Assign delivery partners (FR-7)
As Staff, I want to assign a Delivery Partner to a pickup or delivery task, so that jobs get done.
Persona: Staff

#### Requirements
- Task type is pickup or delivery, linked to an order.
- Assignee must be an active user with role Delivery Partner.
- Reassignment replaces the previous partner.

#### Target outcome
Every pickup and delivery has an accountable partner.

#### Acceptance Criteria
- **AC1**: Given an order and an active partner, When I assign a pickup, Then the partner's task list includes it.
- **AC2**: Given an assigned task, When I assign another partner, Then only the new partner sees it.
- **AC3**: Given a user with role Customer, When I assign them, Then the API returns 400.

#### Definition of Done
- [ ] All acceptance criteria pass as automated tests
- [ ] Code reviewed and merged
- [ ] Assignment UI implemented

### US-11: Record payments (FR-8)
As Staff, I want to record payments against an order, so that balances are accurate.
Persona: Staff

#### Requirements
- Payment has amount, method (cash/card/UPI), date, reference note.
- Order payment state: Unpaid, Partially Paid, Paid.
- Total payments cannot exceed order total.

#### Target outcome
Payment state always reflects recorded payments.

#### Acceptance Criteria
- **AC1**: Given an order total 100, When I record 40 by cash, Then state is Partially Paid.
- **AC2**: Given 40 paid, When I record 60, Then state is Paid.
- **AC3**: Given 40 paid, When I record 80, Then the API returns 400.

#### Definition of Done
- [ ] All acceptance criteria pass as automated tests
- [ ] Code reviewed and merged
- [ ] Payment history listed per order

## Delivery Partner stories

### US-12: View assigned tasks (FR-7)
As a Delivery Partner, I want to see my assigned tasks with address, phone and slot, so that I can plan my route.
Persona: Delivery Partner

#### Requirements
- List shows only tasks assigned to the logged-in partner, with customer address, phone, slot and task type.

#### Target outcome
Partners know exactly what to do and where.

#### Acceptance Criteria
- **AC1**: Given 2 tasks assigned to me and 1 to another partner, When I open my tasks, Then exactly 2 are shown with address, phone and slot.
- **AC2**: Given no tasks, When I open my tasks, Then an empty state is shown.
- **AC3**: Given another partner's task ID, When I request it, Then the API returns 403.

#### Definition of Done
- [ ] All acceptance criteria pass as automated tests
- [ ] Code reviewed and merged
- [ ] Mobile-friendly layout

### US-13: Update job status (FR-5, FR-7)
As a Delivery Partner, I want to mark pickups and deliveries done, so that order status stays current.
Persona: Delivery Partner

#### Requirements
- Partner can set Picked Up on an assigned pickup and Delivered on an assigned delivery.
- Status history records the partner.

#### Target outcome
Field updates flow into order status.

#### Acceptance Criteria
- **AC1**: Given an assigned pickup, When I mark Picked Up, Then order status becomes Picked Up with history entry.
- **AC2**: Given an assigned delivery at Out for Delivery, When I mark Delivered, Then order status becomes Delivered.
- **AC3**: Given an order not assigned to me, When I update it, Then the API returns 403.

#### Definition of Done
- [ ] All acceptance criteria pass as automated tests
- [ ] Code reviewed and merged
- [ ] Status history stored

## Customer stories

### US-14: Register, log in and manage profile (FR-1, FR-2)
As a Customer, I want to register, log in and edit my profile, so that I can use the service.
Persona: Customer

#### Requirements
- Self-registration with name, email, phone, address, password (hashed).
- Login returns a JWT with expiry.
- Customer can view and edit own profile only.

#### Target outcome
Customers have secure accounts.

#### Acceptance Criteria
- **AC1**: Given valid details, When I register, Then I can log in and receive a token.
- **AC2**: Given a wrong password, When I log in, Then the API returns 401 with a clear message.
- **AC3**: Given I am logged in, When I update my address, Then the profile shows the new address.

#### Definition of Done
- [ ] All acceptance criteria pass as automated tests
- [ ] Code reviewed and merged
- [ ] Passwords stored hashed

### US-15: Place an order (FR-4)
As a Customer, I want to choose services and quantities, so that I can request laundry service.
Persona: Customer

#### Requirements
- Customer selects active services and quantities and sees the total before submitting.
- Order is created with status Placed.

#### Target outcome
Customers can self-serve orders.

#### Acceptance Criteria
- **AC1**: Given 3 items of "Iron" at 10, When I view the cart, Then the total shows 30.
- **AC2**: Given a valid cart, When I submit, Then an order is created with status Placed.
- **AC3**: Given an empty cart, When I submit, Then submission is blocked with an error message.

#### Definition of Done
- [ ] All acceptance criteria pass as automated tests
- [ ] Code reviewed and merged
- [ ] Order screens have loading and error states

### US-16: Choose pickup and delivery slots (FR-6)
As a Customer, I want to pick date and time slots, so that service fits my schedule.
Persona: Customer

#### Requirements
- Customer selects pickup and delivery date and an active slot for each.
- Dates must not be in the past; delivery not before pickup.

#### Target outcome
Orders carry customer-chosen schedules.

#### Acceptance Criteria
- **AC1**: Given active slots, When I select pickup and delivery slots, Then they are saved on the order.
- **AC2**: Given a past date, When I submit, Then the API returns 400.
- **AC3**: Given a delivery date before pickup date, When I submit, Then the API returns 400.

#### Definition of Done
- [ ] All acceptance criteria pass as automated tests
- [ ] Code reviewed and merged
- [ ] Date/slot picker implemented

### US-17: Track order status (FR-5)
As a Customer, I want to see my order's status and history, so that I know progress.
Persona: Customer

#### Requirements
- Customer sees only own orders with current status and timestamped history.

#### Target outcome
Customers can follow their order in-app.

#### Acceptance Criteria
- **AC1**: Given I have 2 orders and others exist, When I open my orders, Then only my 2 are shown.
- **AC2**: Given an order with 3 status changes, When I open it, Then 3 history entries with timestamps are shown.
- **AC3**: Given another customer's order ID, When I request it, Then the API returns 403 or 404.

#### Definition of Done
- [ ] All acceptance criteria pass as automated tests
- [ ] Code reviewed and merged
- [ ] Status timeline UI implemented

### US-18: View payments (FR-8)
As a Customer, I want to see payment status and history, so that I know what I owe.
Persona: Customer

#### Requirements
- Customer sees order total, amount paid, balance, state and payment entries for own orders.

#### Target outcome
Customers understand their balance.

#### Acceptance Criteria
- **AC1**: Given an order total 100 with 40 paid, When I view it, Then it shows paid 40, balance 60, Partially Paid.
- **AC2**: Given no payments, When I view the order, Then it shows Unpaid.
- **AC3**: Given another customer's order, When I request its payments, Then the API returns 403 or 404.

#### Definition of Done
- [ ] All acceptance criteria pass as automated tests
- [ ] Code reviewed and merged
- [ ] Payment section on order detail

### US-19: Submit feedback (FR-9)
As a Customer, I want to rate and comment on a delivered order, so that I can share my experience.
Persona: Customer

#### Requirements
- Rating 1-5 with optional comment, one per Delivered order owned by the customer.

#### Target outcome
Customers can give feedback after delivery.

#### Acceptance Criteria
- **AC1**: Given a Delivered order, When I submit rating 4 and a comment, Then feedback is saved.
- **AC2**: Given an order at Processing, When I submit feedback, Then the API returns 400.
- **AC3**: Given feedback already submitted, When I submit again, Then the API returns 409.
- **AC4**: Given rating 6, When I submit, Then the API returns 400.

#### Definition of Done
- [ ] All acceptance criteria pass as automated tests
- [ ] Code reviewed and merged
- [ ] Rating UI implemented

## Coverage
FR-1: US-01, US-14 | FR-2: US-06, US-14 | FR-3: US-02 | FR-4: US-04, US-07, US-15 | FR-5: US-08, US-13, US-17 | FR-6: US-03, US-09, US-16 | FR-7: US-10, US-12, US-13 | FR-8: US-04, US-11, US-18 | FR-9: US-05, US-19
