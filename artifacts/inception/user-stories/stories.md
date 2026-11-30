# User Stories

Approach: persona-based. Acceptance criteria in concise Given/When/Then.

## Customer

### US-1: Register and sign in (FR-1)
As a Customer, I want to create an account and log in so that I can manage my products securely.
- Given I am a new visitor, when I submit valid details, then my Customer account is created.
- Given valid credentials, when I log in, then I receive access to customer features only.
- Given invalid credentials, when I log in, then I see a clear error.

### US-2: Register a purchased product (FR-2)
As a Customer, I want to register a product with its purchase details so that its warranty is tracked.
- Given required fields (name, model, serial, purchase date, warranty months), when I save, then the product is stored with a computed expiry date.
- Given missing or invalid fields, when I save, then validation errors are shown.
- Given other customers' products, when I list products, then I only see mine.

### US-3: View warranty status (FR-3)
As a Customer, I want to see whether each product is under warranty so that I know my coverage.
- Given a product with expiry in the future, when I view it, then it shows Active and days remaining.
- Given a product past expiry, when I view it, then it shows Expired.

### US-4: Submit a service request (FR-4)
As a Customer, I want to submit a service request for my product so that it gets repaired.
- Given my product, when I submit an issue description and priority, then a request is created with status Submitted.
- Given the product's warranty state, when the request is created, then it is flagged in or out of warranty.
- Given a product I do not own, when I try to submit, then it is rejected.

### US-5: Track request status and schedule (FR-5, FR-6)
As a Customer, I want to follow my request's status and repair date so that I know what to expect.
- Given my request, when I open it, then I see current status, technician and scheduled date/time.
- Given status changes, when I view the timeline, then each change shows its timestamp.
- Given a request still Submitted, when I cancel it, then it becomes Cancelled.

### US-6: View my service history (FR-8)
As a Customer, I want a chronological service history per product so that I can review past repairs.
- Given a product, when I open its history, then I see requests, technician, dates, parts used and notes in order.

## Technician

### US-7: See assigned jobs and schedule (FR-5)
As a Technician, I want to view my assigned requests and repair schedule so that I can plan my work.
- Given assignments, when I open my jobs, then I see only requests assigned to me, sorted by repair date.
- Given a request, when I open it, then I see product details, issue and warranty flag.

### US-8: Update request status (FR-6)
As a Technician, I want to update the progress of my jobs so that everyone sees the current state.
- Given a Scheduled request, when I start work, then status becomes In Progress.
- Given an In Progress request, when I finish, then status becomes Completed.
- Given an invalid transition, when I attempt it, then it is rejected with an error.

### US-9: Log replacement parts and notes (FR-7)
As a Technician, I want to record parts used and repair notes so that the history is accurate.
- Given my request, when I add part name, number, quantity and cost, then it appears in the request's parts log.
- Given invalid quantity or cost, when I save, then validation errors are shown.
- Given a request not assigned to me, when I try to add parts, then it is denied.

## Admin

### US-10: Manage users and roles (FR-1, FR-9)
As an Admin, I want to list users and assign roles so that technicians and admins have the right access.
- Given the user list, when I promote a user to Technician, then they gain technician access.
- Given a non-admin, when they call admin functions, then access is denied.

### US-11: Review and filter all requests (FR-9)
As an Admin, I want an overview of all service requests so that I can manage workload.
- Given requests, when I filter by status, technician or date, then matching results are shown.
- Given an empty result, when filtering, then a clear empty state is shown.

### US-12: Assign technician and schedule repair (FR-5, FR-6)
As an Admin, I want to assign a technician and set a repair date/time so that work is organised.
- Given a Submitted request, when I assign a technician, then status becomes Assigned.
- Given an Assigned request, when I set a date/time, then status becomes Scheduled and it shows to customer and technician.
- Given a user who is not a technician, when I try to assign, then it is rejected.

### US-13: Manage warranty and records (FR-3, FR-8, FR-9)
As an Admin, I want to edit warranty periods and manage any record so that data stays correct.
- Given a product, when I change warranty months, then expiry and status are recalculated.
- Given any product or request, when I open its history, then I see the full record.
- Given parts entries, when I correct or remove one, then the log is updated.
