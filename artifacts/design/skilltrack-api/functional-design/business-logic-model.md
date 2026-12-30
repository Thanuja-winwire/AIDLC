# Business Logic Model: skilltrack-api

Rule ids (BR-xx) refer to `business-rules.md`.

## Sign-in and access checks

**Sign in**: normalise the email, find the user, check the password and active flag (BR-01), then return a token and the user. The token lasts 8 hours by default (configurable). There is no refresh.

**Protected request**: verify the token, load the user, check active (BR-02), check role (BR-03, BR-04), then apply ownership or team scope (BR-05, BR-06).

## Employees

**Create**: validate fields (BR-08, BR-09), check department and manager (BR-10, BR-11), hash the password, save as active.

**Update**: only the fields sent are changed. A null `department_id` or `manager_id` clears it; null is invalid for other fields. In one transaction:

1. Load the user (BR-33).
2. If the actor is the target, refuse a role change or deactivation (BR-13, BR-14). Sending the current value is not a change.
3. If the target is a manager being deactivated or given another role, check for direct reports (BR-12). This includes a change to Administrator.
4. Validate email, department and manager where they change (BR-08, BR-10, BR-11).
5. Save.

Deactivation keeps the user's manager, skills and assignments. A deactivated employee drops out of team views and returns on reactivation.

## Departments and skills

**Create or rename**: trim, check blank and duplicate (BR-16), save.

**Delete**: find the record, check it is unused (BR-17, BR-18), delete.

## Training programs

**Create or update**: validate title and description (BR-16), check linked skills (BR-19), save. When `skill_ids` is sent it replaces the whole set. Setting `is_active` retires or reactivates the program.

**Delete**: refuse if any assignment exists (BR-20), otherwise delete the program and its skill links.

**List**: the catalog returns active programs; the admin list returns all.

## Skill profiles

**Add**: check the skill exists and is not already on the profile (BR-22, BR-23), save with the level.

**Change level or remove**: find the entry by signed-in user and skill (BR-25), then apply.

## Assignments and progress

**Assign**:

1. Confirm the employee is an active direct report (BR-06, BR-26).
2. Load the program and check it is active (BR-27).
3. Check it is not already assigned (BR-28).
4. Save as Not started, recording the manager and time (BR-29).

**Update status**: find the assignment by id and signed-in user (BR-05), then set the status (BR-30, BR-31). If the status is unchanged, succeed without changing `updated_at`.

**Summarise**: count the user's assignments by status, including inactive programs. With none, all counts are zero.

## Team views

**List**: active users whose manager is the actor.

**Member overview**: confirm team scope (BR-06), then return the account, skills, assignments and summary. It offers no way to edit skills or progress.

The overview includes all of the member's assignments, including those made by earlier managers.

## List ordering

| List | Order |
|---|---|
| Employees, team | Full name |
| Departments, skills, profile skills | Name |
| Programs | Title |
| Assignments | Newest first |

## Demo seed data

Seeding can be run repeatedly without creating duplicates or overwriting changes.

| Data | Content |
|---|---|
| Departments | Engineering, People Operations |
| Skills | Python, React, SQL, Communication, Project Management |
| Programs | Python Fundamentals, React Essentials, Effective Communication (all active, with linked skills) |
| Accounts | `admin@skilltrack.example` (Administrator), `manager@skilltrack.example` (Manager), `employee@skilltrack.example` (Employee, reports to the manager) |
| Profile and training | The employee has two skills and one In progress assignment |

The demo password is documented in the README and can be overridden by configuration. Seed accounts are for demonstration only.

## Story coverage

| Story | Logic | Rules |
|---|---|---|
| US-01 | Sign-in and access checks | BR-01 to BR-07 |
| US-02 | Skill profiles | BR-22 to BR-25 |
| US-03 | Program list | BR-21 |
| US-04 | Update status | BR-05, BR-30, BR-31 |
| US-05 | Summarise | - |
| US-06 | Team list | BR-04, BR-06 |
| US-07 | Assign | BR-26 to BR-29 |
| US-08 | Member overview | BR-06 |
| US-09 | Departments | BR-16, BR-17 |
| US-10 | Employees | BR-08 to BR-15 |
| US-11 | Skills | BR-16, BR-18 |
| US-12 | Programs | BR-16, BR-19 to BR-21 |
