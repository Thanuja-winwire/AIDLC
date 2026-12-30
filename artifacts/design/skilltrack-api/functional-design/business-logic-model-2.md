# Business Logic Model: skilltrack-api (Version 2)

Rule ids (BR-xx) refer to `business-rules-2.md`.

## Sign-in and access checks

**Sign in**: normalise the email, find the user, check the password and active flag (BR-01), then return a token and the user. The token lasts 8 hours by default (configurable). There is no refresh.

**Protected request**: verify the token, load the user, check active (BR-02), check role (BR-03, BR-04), then apply ownership or team scope (BR-05, BR-06).

## Employees

**Create**: validate fields (BR-08, BR-09), check department, manager and job role (BR-10, BR-11, BR-38), hash the password, save as active, with the job role if given.

**Update**: only the fields sent are changed. A null `department_id`, `manager_id` or `job_role_id` clears it; null is invalid for other fields. In one transaction:

1. Load the user (BR-33).
2. If the actor is the target, refuse a role change or deactivation (BR-13, BR-14). Sending the current value is not a change.
3. If the target is a manager being deactivated or given another role, check for direct reports (BR-12). This includes a change to Administrator.
4. Validate email, department, manager and job role where they change (BR-08, BR-10, BR-11, BR-38).
5. Save.

Deactivation keeps the user's manager, skills, assignments and job role. A deactivated employee drops out of team views and summaries, and returns on reactivation.

Administrators may set their own job role (BR-39).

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

Assigning a suggested program from the dashboard is this same action.

**Update status**: find the assignment by id and signed-in user (BR-05), then set the status (BR-30, BR-31). If the status is unchanged, succeed without changing `updated_at`.

**Summarise**: count the user's assignments by status, including inactive programs. With none, all counts are zero.

## Team views

**List**: active users whose manager is the actor.

**Member overview**: confirm team scope (BR-06), then return the account, skills, assignments and summary. It offers no way to edit skills or progress.

The overview includes all of the member's assignments, including those made by earlier managers.

## Job roles (new)

**Create**: trim and check the name (BR-16), check the required skills (BR-35, BR-36), save both together.

**Update**: only the fields sent are changed. `skills`, when sent, replaces the whole list. Null is invalid for both fields.

**Delete**: find the job role (BR-33), refuse if any user has it (BR-37), then delete it with its requirements.

**List**: all job roles with their required skills and `has_users`.

## Gap calculation (new)

One calculation serves every view.

For one person:

1. Find the job role. Without one, return `no_job_role` and no skills.
2. Load its required skills. With none, return `no_required_skills` and no skills.
3. For each required skill, take the level on the person's profile, if any, and decide met or gap (BR-40).
4. For each gap, list the active programs linked to that skill, each with the person's assignment status or none (BR-42).
5. Return `compared` with every required skill.

**Overview** for a list of people:

1. Calculate each person as above.
2. Make one row per person: name, job role name, state, number required and number of gaps. Both numbers are zero unless `compared`.
3. `people_compared` counts `compared` people. `meeting_all` counts those with no gaps.
4. `common_gaps` lists every skill at least one person is short of, with the number of people, most people first and then by name.

| View | People | Scope check |
|---|---|---|
| My gaps | The signed-in user | BR-44 |
| Team overview | Active direct reports (not the manager) | BR-04 |
| Team member | One direct report | BR-06 |
| Organisation overview | All active users, of every access role | BR-04 |
| Organisation member | One active user | BR-45 |

## List ordering

| List | Order |
|---|---|
| Employees, team, gap overview rows | Full name |
| Departments, skills, profile skills, job roles, required skills, gap report skills | Name |
| Programs, suggested programs | Title |
| Assignments | Newest first |
| Common gaps | People short (most first), then name |

## Demo seed data

Seeding can be run repeatedly without creating duplicates or overwriting changes.

| Data | Content |
|---|---|
| Departments | Engineering, People Operations, Sales |
| Skills | Python, Communication, Project Management, Data Analysis, Leadership |
| Programs | Python Fundamentals, Effective Communication, Leading Teams, Data Analysis Basics (all active, with linked skills) |
| Accounts | `admin@skilltrack.example` (Administrator), `manager@skilltrack.example` (Manager), `employee@skilltrack.example` (Employee, reports to the manager) |
| Profile and training | The employee has Python at Intermediate and Python Fundamentals In progress |
| Job role "Software Developer" *(new)* | Python Intermediate, Communication Intermediate, Data Analysis Beginner |
| Job role "Engineering Manager" *(new)* | Leadership Advanced, Communication Advanced, Project Management Intermediate |

- The demo employee gets Software Developer (one met skill, two gaps) and the demo manager gets Engineering Manager. The demo administrator gets none, which shows the "no job role" case.
- A job role that already exists, matched by name, is left as it is.
- An existing demo account gets its sample job role only if it has none. Nothing else about it changes. The sample skill and assignment are therefore added only when the seed creates the employee account. This changes version 1 behaviour, which re-added them if missing.

The demo password is documented in the README and can be overridden by configuration. Seed accounts are for demonstration only.

## Upgraded databases

The three new tables are created at start-up. Existing rows are not changed, and every user starts without a job role.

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
| US-13 | Gap calculation, My gaps | BR-32, BR-40 to BR-42, BR-44, BR-46 |
| US-14 | Gap overview, team | BR-04, BR-06, BR-41, BR-43 |
| US-15 | Assign | BR-26 to BR-29, BR-42 |
| US-16 | Job roles | BR-16, BR-35 to BR-37 |
| US-17 | Employees | BR-38, BR-39 |
| US-18 | Gap overview, organisation | BR-04, BR-43, BR-45 |
