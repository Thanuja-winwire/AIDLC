# Business Rules — crm-app

## BR-A Authentication and Access
- BR-A1: Login needs a valid email and password and an active user; otherwise 401 with a generic message.
- BR-A2: Every endpoint except login and health requires a valid token.
- BR-A3: Executives can read and write only records they own (customers, leads) and reminders and interactions they own or that are attached to their own customer/lead. Another user's record returns 404.
- BR-A4: Admin-only actions (users, stage config, owner reassignment, per-executive breakdown) return 403 to executives.
- BR-A5: Admin sees all records.

## BR-U Users
- BR-U1: Email unique (case-insensitive); password at least 8 characters; stored hashed.
- BR-U2: Deactivated users cannot log in, and existing tokens are rejected on the next request (is_active is checked on each request).
- BR-U3: Deactivation never deletes or reassigns records; they stay assigned until an Admin reassigns them.
- BR-U4: An admin cannot deactivate or demote themselves, so an active admin always remains.
- BR-U5: Owner reassignment targets must be active users.

## BR-C Customers
- BR-C1: Name required. Email, if given, must be a valid format.
- BR-C2: The owner is the creator. Only Admin may change the owner.
- BR-C3: No hard delete.
- BR-C4: Search `q` matches name, company, email, phone (case-insensitive contains).

## BR-L Leads
- BR-L1: Name required; estimated_value >= 0.
- BR-L2: A new lead gets the first-position stage unless stage_id is given. Status starts `open`, or is derived if the given stage is final. Owner is the creator.
- BR-L3: A linked customer_id must be visible to the acting user.
- BR-L4: No hard delete.
- BR-L5: Converted leads (status `converted`) can't be moved between stages; they stay in the list and in reports.

## BR-P Pipeline
- BR-P1: Moving a lead to a stage whose is_won = true sets status `won`. is_lost = true sets `lost`. Any other stage sets `open`, so moving back reopens it.
- BR-P2: Every move (including creation) appends a StageHistory row. Moving to the same stage is a no-op returning 200 with no history row.
- BR-P3: Stage names unique and non-empty. Stage `position` changes re-order the others so positions stay contiguous.
- BR-P4: A stage can't be deleted while leads use it (409). The Won and Lost stages can't be deleted.
- BR-P5: Exactly one stage is flagged won and one lost by default; a stage can't be both.
- BR-P6: Board totals: count and sum of estimated_value per stage over leads visible to the user.

## BR-V Lead Conversion
- BR-V1: Conversion is allowed for any lead that is not already converted (400 otherwise).
- BR-V2: It creates a customer from the lead (name, company, email, phone, notes empty) owned by the lead's owner.
- BR-V3: The lead's customer_id is set and status becomes `converted`. Its stage and history are unchanged.
- BR-V4: The lead's reminders and interactions stay on the lead.
- BR-V5: If the lead was already linked to a customer, conversion links to that customer and creates no new one.
- BR-V6: A converted lead is excluded from `pipeline_value`.

## BR-R Reminders
- BR-R1: Title and due_at required; exactly one of customer_id / lead_id, and it must be visible to the user.
- BR-R2: The owner is the creator. The due time may be in the past (it is then immediately overdue).
- BR-R3: Complete sets status `completed` and completed_at. Completing again is idempotent. A completed reminder can't be edited.
- BR-R4: Rescheduling means PATCH due_at on a pending reminder.
- BR-R5: Filters: `today` = pending and due_at on the current UTC day; `overdue` = pending and due_at before now; `upcoming` = pending and due_at after the end of today.
- BR-R6: Notification count = overdue + due_today, scoped to the current user's own reminders (also for Admin).

## BR-I Interactions
- BR-I1: type must be one of the four values; summary required; occurred_at defaults to now and can't be more than 1 day in the future.
- BR-I2: Exactly one of customer_id / lead_id, visible to the user. Author is the current user.
- BR-I3: Interactions can't be edited. Delete is allowed for the author or Admin.
- BR-I4: The timeline is ordered by occurred_at descending.

## BR-S Reports
- BR-S1: Date range applies to created_at (leads created), the closing stage change (won/lost), and occurred_at (interactions). Default range is the last 30 days. date_from <= date_to, else 400.
- BR-S2: leads_won / leads_lost count leads whose latest move into a won/lost stage falls in the range, and which currently have status won/lost.
- BR-S3: conversion_rate = leads_won / (leads_won + leads_lost), as a percentage with 1 decimal; 0 when the denominator is 0.
- BR-S4: pipeline_value = current open-lead value (not date-filtered). won_revenue = sum of value for leads won in range.
- BR-S5: interactions_logged counts interactions in range. overdue_reminders is a current count.
- BR-S6: Executives always get their own data (executive_id is ignored). Admin may pass executive_id; with none, totals cover everyone.
- BR-S7: The breakdown (admin) returns one row per active-or-historical executive with the same metrics.
- BR-S8: CSV export has a header row and one row per executive for Admin, or one row for the executive. It uses the same filters.

## BR-D Dashboard
- BR-D1: Role-aware via the same scoping. Reminders list is the user's own due today and overdue items (capped at 10). Recent interactions: latest 10 visible. Metrics: summary for the last 30 days.

## Validation and Errors
- 422 for schema validation, 400 for rule violations, 404 for missing or not-visible records, 409 for conflicts (duplicate email, stage name, stage in use).
