# Business Logic Model — crm-app

## Scoping Rule (used by all flows)
```
scope(user, query):
  if user.role == admin: return query
  customers/leads:  query.filter(owner_id == user.id)
  reminders:        query.filter(owner_id == user.id)
  interactions:     query.filter(author_id == user.id
                       OR customer/lead belongs to user)
```
Single-record lookups use the scoped query and raise 404 if nothing matches.

## Flow 1: Login
1. Find user by lower-cased email. Verify password hash. Reject if missing, wrong or inactive (401).
2. Issue a JWT (sub = user id, role, expiry). Return token and user.
3. Each request: decode token, load user, reject if inactive (401).

## Flow 2: Create Lead
1. Validate input (BR-L1). Resolve stage (given or first position). Check the customer is visible.
2. Insert lead (owner = current user, status derived from stage).
3. Insert StageHistory (from null, to stage).

## Flow 3: Move Lead (pipeline)
1. Load the lead in scope; reject if converted (400). Load the target stage (404 if missing).
2. If same stage, return the lead. Otherwise set stage_id, and status by stage flags (BR-P1).
3. Insert StageHistory (from, to, user, now). Update updated_at. Return the lead.

## Flow 4: Convert Lead
1. Load the lead in scope; reject if status is converted.
2. If customer_id is already set, reuse that customer. Otherwise create a customer from the lead fields, owner = lead owner.
3. Set lead.customer_id and status `converted`. Return the customer.

## Flow 5: Reassign Owner (admin)
1. Validate the new owner is an active user. Set owner_id on the customer or lead. Related reminders and interactions are unchanged.

## Flow 6: Reminders
- Create: validate target is visible, insert pending reminder.
- Complete: set status and completed_at (idempotent).
- Update: pending only; modify title, note, due_at.
- Notification count: count pending reminders of the user with due_at <= end of today, split into overdue (due_at < now) and due_today.

## Flow 7: Interactions
- Create: validate type and target, insert with author = current user.
- List: filtered by customer_id or lead_id within scope, ordered by occurred_at desc.
- Delete: author or Admin.

## Flow 8: Stage Administration (admin)
- Create: append at the end (position = max + 1), unique name. Won and Lost remain flagged stages.
- Update: rename (unique) or reposition; renumber the others contiguously.
- Delete: refuse if used by leads or flagged won/lost.

## Flow 9: Reports
```
summary(user, date_from, date_to, executive_id):
  owner filter = user.id if executive; executive_id or none if admin
  leads_created  = count(leads created in range)
  closing(lead)  = latest StageHistory row whose to-stage is won/lost
  leads_won      = count(leads status won, closing in range)
  leads_lost     = count(leads status lost, closing in range)
  conversion_rate= won / (won + lost) * 100, 0 if no closed leads
  pipeline_value = sum(value of open leads)
  won_revenue    = sum(value of won leads closed in range)
  interactions_logged = count(interactions in range by scope)
  overdue_reminders   = count(pending reminders with due_at < now)
breakdown(admin) = summary computed per executive
export = summary or breakdown rendered as CSV
```

## Flow 10: User Administration
- Create: unique email, hash password. Update: partial; password re-hashed if given.
- Deactivate: set is_active false (not self). Records stay assigned (BR-U3).

## Flow 11: Seed on Startup
- If no users exist: create the admin from settings. If no stages exist: create the 7 default stages.

## Flow 12: Dashboard
- Aggregate: pipeline counts/values per stage (board query), own due-today and overdue reminders, latest interactions, 30-day summary.
