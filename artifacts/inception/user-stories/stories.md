# User Stories

Organized by persona. Acceptance criteria use Given/When/Then. Edge cases are dedicated stories (US-11 to US-13 at the end).

## Donor

### US-1: Register and Manage Account (FR1)
As a Donor, I want to register and log in so that I can post food on behalf of my business.
- **Given** I submit valid signup details with the Donor role, **when** I register, **then** my account is created as Pending until an Admin approves it.
- **Given** my account is approved, **when** I log in with email and password, **then** I receive a session and see the Donor home.
- **Given** I enter invalid credentials, **when** I log in, **then** I see a clear error and no session is created.

### US-2: Create and Manage Surplus Listings (FR2, FR3, FR4)
As a Donor, I want to post, edit and withdraw surplus listings so that NGOs can see what is available.
- **Given** I fill in title, category, quantity, unit, expiry, address, pickup window and allergen notes, **when** I submit, **then** the listing is Available.
- **Given** my listing has no approved requests, **when** I edit or withdraw it, **then** it updates or becomes Withdrawn and disappears from browsing.
- **Given** a listing expires within a set threshold, **when** I view my listings, **then** it shows an "expiring soon" indicator.

### US-3: Review Requests and Schedule Pickup (FR5, FR6)
As a Donor, I want to approve or decline requests and set a pickup time so that handover is organized.
- **Given** an NGO has requested a quantity, **when** I approve it, **then** that quantity is reserved and I choose a pickup time within my pickup window.
- **Given** I decline a request, **when** I confirm, **then** the NGO is notified and the quantity stays available.
- **Given** I choose a time outside my pickup window, **when** I save, **then** I see a validation error.

## NGO

### US-4: Register and Browse Available Food (FR1, FR3, FR4)
As an NGO, I want to register and browse available listings so that I can find food for the people I serve.
- **Given** my NGO account is approved, **when** I open Browse, **then** I see only Available, unexpired listings with remaining quantity.
- **Given** I filter by category or expiry, **when** I apply filters, **then** the list updates accordingly.
- **Given** a listing is expiring soon, **when** I view it, **then** it shows an "expiring soon" badge.

### US-5: Request a Donation and Choose Fulfilment (FR5, FR6)
As an NGO, I want to request a quantity and choose self-pickup or volunteer delivery so that I can receive the food.
- **Given** a listing has remaining quantity, **when** I request a quantity no greater than remaining, **then** a Pending request is created and the donor is notified.
- **Given** my request is approved, **when** I choose volunteer delivery, **then** an open delivery task is created.
- **Given** I choose self-pickup, **when** I confirm, **then** no delivery task is created.

### US-6: Confirm Receipt (FR7, FR9)
As an NGO, I want to confirm receipt so that the donation is recorded as complete.
- **Given** the food is Delivered or picked up, **when** I confirm receipt, **then** the request is Completed and added to history.
- **Given** the request is not yet delivered, **when** I view it, **then** confirm receipt is unavailable.

## Volunteer

### US-7: Register and Claim Delivery Tasks (FR1, FR7)
As a Volunteer, I want to see open delivery tasks and claim one so that I can help deliver food.
- **Given** open tasks exist, **when** I view the task board, **then** I see pickup address, drop-off address, pickup time and food details.
- **Given** a task is open, **when** I claim it, **then** it is assigned to me and removed from the open board.

### US-8: Update Delivery Status (FR7, FR8)
As a Volunteer, I want to mark Picked Up and Delivered so that donors and NGOs know progress.
- **Given** I have claimed a task, **when** I mark Picked Up, **then** the status updates and the donor and NGO are notified.
- **Given** the task is Picked Up, **when** I mark Delivered, **then** the NGO is notified to confirm receipt.
- **Given** I did not claim the task, **when** I try to update it, **then** the request is rejected.

## Admin

### US-9: Approve and Manage Users (FR1, FR10)
As an Admin, I want to approve, reject and deactivate accounts so that only legitimate participants use the platform.
- **Given** pending Donor or NGO accounts exist, **when** I approve one, **then** the user can log in and is notified.
- **Given** I deactivate a user, **when** they next attempt access, **then** access is denied.

### US-10: Platform Overview and Reports (FR9, FR10)
As an Admin, I want a dashboard and full history so that I can monitor activity and impact.
- **Given** I open the dashboard, **when** it loads, **then** I see totals for donations, quantity, active listings and open deliveries.
- **Given** I filter history by date, status or category, **when** I apply filters, **then** all matching records across roles are shown.

## Cross-Role

### US-11: Donation History and Notifications (FR8, FR9)
As a Donor or NGO, I want my history and notifications so that I can track what happened.
- **Given** I have completed donations, **when** I open History, **then** I see only my own records, filterable by date, status and category.
- **Given** a relevant event occurs (request, approval, claim, status change), **when** I open the app, **then** I see an unread in-app notification.

### US-12: Volunteer and Role-Based History (FR9)
As a Volunteer, I want to see my delivery history so that I can track my contribution.
- **Given** I have completed deliveries, **when** I open History, **then** I see only my deliveries, filterable by date and status.

## Edge Cases

### US-13: Concurrency and Expiry Safeguards (FR3, FR4, FR5, FR7)
As a user of the platform, I want conflicting or invalid actions to be handled safely so that data stays correct.
- **Given** two volunteers claim the same task at once, **when** both submit, **then** exactly one succeeds and the other sees "already claimed".
- **Given** a request exceeds the remaining quantity, **when** I submit, **then** it is rejected with the remaining amount shown.
- **Given** two NGOs request the last quantity at the same time, **when** the donor approves, **then** total reserved quantity never exceeds the listing quantity.
- **Given** a listing passes its expiry time, **when** the expiry job runs, **then** it becomes Expired, is hidden from browsing, and pending requests are closed with notifications.
- **Given** an Expired listing, **when** an NGO tries to request it, **then** the request is rejected.
