# Business Logic Model: marketplace-platform

## State machines

### Project
draft -> published (Client publish) | published -> draft? No. Transitions:
- draft -> published (publish; requires at least one requirement)
- published -> closed (Client close, only if no active contract)
- draft -> closed
- published -> in_progress (automatic on proposal accept)
- in_progress -> published (automatic on contract cancel)
- in_progress -> completed (automatic on contract complete)

### Proposal
pending -> accepted (Client) | pending -> rejected (Client, or automatically when another is accepted) | pending -> withdrawn (Freelancer).
Terminal states: accepted, rejected, withdrawn. After a contract cancel, the project is re-published but previous proposals stay as they are; the Freelancer whose proposal was accepted cannot resubmit (unique per project).

### Contract
active -> completed (Client, all milestones completed, at least one milestone exists) | active -> cancelled (Client).

### Milestone
pending -> in_progress (automatic on first deliverable submitted) -> completed (automatic on deliverable accepted). Rejection of the only open deliverable returns the milestone to pending if no other submitted deliverable exists... simplified: milestone stays in_progress after rejection until a deliverable is accepted.

### Deliverable
submitted -> accepted | submitted -> rejected (with feedback). Terminal. A rejected deliverable is history; the Freelancer submits a new one.

### Payment
Created with a status (pending/paid/failed); status may be edited by the recorder (Client/Admin) afterwards.

## Flows

### F1 Register / Login
1. Register validates email uniqueness and role in {client, freelancer}; hashes password; returns user.
2. Login verifies credentials; suspended users get 403 `USER_SUSPENDED`; returns JWT (sub, role, exp).

### F2 Publish project
Client owner only; project must be draft with >=1 requirement; sets published. Only draft/published projects may be edited; requirements replaced as a whole list.

### F3 Submit proposal
Freelancer; project must be published; no existing proposal by this freelancer for the project; creates pending.

### F4 Accept proposal (single transaction)
1. Client owns the project; project is published; proposal is pending.
2. Create contract (amount = bid_amount, status active).
3. Mark proposal accepted; all other pending proposals on the project rejected.
4. Project -> in_progress. Any failure rolls back everything.

### F5 Define milestone
Contract active, Client party. Sum of existing milestone amounts + new amount <= contract amount (on update, exclude the edited one). Only pending milestones can be edited or deleted, and only if no deliverables or payments exist.

### F6 Submit deliverable
Freelancer party; contract active; milestone not completed. Creates submitted deliverable; milestone pending -> in_progress.

### F7 Review deliverable
Client party; deliverable is submitted. Accept: deliverable accepted, milestone completed. Reject: feedback required; deliverable rejected; milestone stays in_progress.

### F8 Record payment
Client party or Admin; milestone exists; amount > 0; sum of payments (status pending or paid, excluding failed) for the milestone + new amount <= milestone amount. Contract summary: total_paid (status paid only), contract amount, remaining.

### F9 Complete contract
Client; contract active; milestones exist and all completed. Contract -> completed, project -> completed.

### F10 Cancel contract
Client; contract active. Contract -> cancelled; project -> published; milestones left unchanged (data retained, read-only because contract is not active).

### F11 Messages
Contract parties post (active or completed/cancelled contracts: allowed only while active). Admin and parties can list in ascending time order. Admin cannot post.

### F12 Admin moderation
Admin lists users with filters; suspend/reactivate any non-admin user. Suspension blocks login and invalidates access on next request (active check on every authenticated request).

### F13 Dashboards
- Client: own projects with counts, active contracts.
- Freelancer: published projects open for proposals, own proposals, active contracts.
- Admin: totals of users, projects, contracts, total paid.
