# User Stories

Feature-based; persona shown in each story. Acceptance criteria as checklists.

### US-1: Register an account (FR-1)
As a Client or Freelancer, I want to sign up with email and password so that I can use the platform.
- [ ] Role selectable: Client or Freelancer only
- [ ] Duplicate email rejected with clear error
- [ ] Password stored hashed; minimum length enforced
- [ ] Successful signup leads to login/dashboard

### US-2: Log in and view my profile (FR-1)
As any user, I want to log in so that I get secure, role-based access.
- [ ] Valid credentials return a JWT with expiry
- [ ] Invalid credentials give a generic error
- [ ] Suspended users cannot log in
- [ ] Current-user endpoint returns id, email, role

### US-3: Create and publish a project with requirements (FR-2)
As Alex (Client), I want to create a project with requirements and publish it so that freelancers can find it.
- [ ] Fields: title, description, budget, deadline, requirement items
- [ ] Draft projects visible only to owner
- [ ] Publishing makes it visible to Freelancers
- [ ] Owner can edit and close the project

### US-4: Browse published projects (FR-2, FR-10)
As Jordan (Freelancer), I want to browse open projects so that I can find work.
- [ ] Only published projects listed
- [ ] Detail view shows requirements, budget, deadline
- [ ] Empty state shown when none exist

### US-5: Submit and withdraw a proposal (FR-3)
As Jordan (Freelancer), I want to submit a proposal so that I can compete for a project.
- [ ] Fields: cover letter, bid amount, estimated duration
- [ ] Only one proposal per project per freelancer
- [ ] Freelancer can withdraw a pending proposal
- [ ] Cannot propose on non-published projects

### US-6: Review and accept a proposal (FR-3, FR-4)
As Alex (Client), I want to review proposals and accept one so that a contract starts.
- [ ] Client sees proposals only for own projects
- [ ] Accepting creates a contract with amount = bid
- [ ] Other proposals auto-rejected; project becomes in_progress
- [ ] Client can reject individual proposals

### US-7: View my contracts (FR-4)
As Jordan (Freelancer), I want to see my contracts so that I know my active work.
- [ ] Only parties (and Admin) can view a contract
- [ ] Shows amount, status, project, counterparty

### US-8: Complete or cancel a contract (FR-4)
As Alex (Client), I want to mark a contract completed or cancelled.
- [ ] Only the Client can change status
- [ ] Completing sets project completed
- [ ] Status changes are validated (no changes from final states)

### US-9: Define milestones (FR-5)
As Alex (Client), I want to define milestones on a contract so that work and payment are staged.
- [ ] Fields: title, description, amount, due date
- [ ] Sum of milestone amounts cannot exceed contract amount
- [ ] Client can edit/delete milestones that are still pending
- [ ] Both parties can view milestones

### US-10: Submit a deliverable (FR-6)
As Jordan (Freelancer), I want to submit a deliverable for a milestone.
- [ ] Fields: title, link and/or notes (at least one)
- [ ] Milestone moves to in_progress on first submission
- [ ] Only the contract's freelancer can submit

### US-11: Accept or reject a deliverable (FR-6)
As Alex (Client), I want to accept or reject deliverables with feedback.
- [ ] Rejection requires feedback text
- [ ] Acceptance marks the milestone completed
- [ ] Freelancer sees status and feedback

### US-12: Exchange messages on a contract (FR-7)
As Alex or Jordan, I want a message thread per contract.
- [ ] Parties can post text messages; ordered by time
- [ ] Admin can read but not post
- [ ] Non-parties get 403

### US-13: Record and view payments (FR-8)
As Alex (Client), I want to log payments against milestones so that there is a record.
- [ ] Fields: amount, date, method note, status
- [ ] Client or Admin can record; Freelancer can view
- [ ] Total paid shown against contract amount
- [ ] Total paid cannot exceed contract amount

### US-14: See a role-specific dashboard (FR-10)
As any user, I want a home dashboard relevant to my role.
- [ ] Client: my projects and pending proposals
- [ ] Freelancer: open projects and my proposals
- [ ] Admin: platform overview counts
- [ ] Loading, empty and error states present

### US-15: Manage users and oversee platform (FR-9)
As Sam (Admin), I want to list, suspend and reactivate users and view all projects, contracts and payments.
- [ ] User list with role and status
- [ ] Suspend/reactivate takes effect on next login/request
- [ ] Admin cannot suspend self
- [ ] Read-only views of projects, contracts, payments
