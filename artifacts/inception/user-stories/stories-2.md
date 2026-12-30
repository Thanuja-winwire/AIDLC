# SkillTrack User Stories — Version 2

18 compact stories, grouped by role, with happy-path and key denial criteria. US-13 to US-18 are new in version 2.

"Role" means the access role (Employee, Manager, Administrator). "Job role" means the job position and its required skills.

## Requirement references

| Id | Requirement (from the requirements document) |
|---|---|
| FR-1 | Sign-in and role-based access |
| FR-2 | Personal skills profile |
| FR-3 | Training catalog |
| FR-4 | Assigned training and progress |
| FR-5 | Development progress summary |
| FR-6 | Manager team view |
| FR-7 | Training assignment |
| FR-8 | Team skills and progress review |
| FR-9 | Employee management |
| FR-10 | Department management |
| FR-11 | Skills catalog management |
| FR-12 | Training program management |
| FR-13 | Own skill gaps and training suggestions |
| FR-14 | Team skill gaps and summary |
| FR-15 | Assigning a suggested program |
| FR-16 | Job role management |
| FR-17 | Job role assignment |
| FR-18 | Organisation skill gaps and summary |

## Employee

### US-01: Sign in to SkillTrack (FR-1)
**Persona**: Employee (applies to all three roles)

As a user, I want to sign in with my email and password, so that I can reach the features for my role.

**Acceptance criteria**
- Valid credentials sign me in and show navigation for my role only.
- A wrong email or password shows one generic error that does not reveal which was wrong.
- A deactivated account cannot sign in or keep using an existing session.
- Requests without a valid session are rejected and I am returned to sign-in.

### US-02: Maintain my skills profile (FR-2)
**Persona**: Employee

As an employee, I want to add, update, and remove skills with a proficiency level, so that my profile reflects what I can do.

**Acceptance criteria**
- I can add a skill from the skills catalog with a level: Beginner, Intermediate, Advanced, or Expert.
- I can change the level or remove the skill, and the change persists.
- Adding the same skill twice or choosing an invalid level is rejected with a clear message.
- I cannot change another person's profile.

### US-03: Browse the training catalog (FR-3)
**Persona**: Employee

As an employee, I want to browse available training programs, so that I know what development is offered.

**Acceptance criteria**
- I see each active program's title and description, plus any linked skills.
- An empty catalog shows a helpful empty state.
- I cannot create, edit, or delete programs.

### US-04: Update progress on assigned training (FR-4)
**Persona**: Employee

As an employee, I want to view my assigned training and record progress, so that my manager and I know where it stands.

**Acceptance criteria**
- I see my assignments, each with status Not started, In progress, or Completed.
- I can change the status and it persists.
- An invalid status is rejected.
- I cannot view or update another employee's assignment, or assign a program to myself.

### US-05: See my development progress (FR-5)
**Persona**: Employee

As an employee, I want a summary of my assignments by status, so that I can see my development at a glance.

**Acceptance criteria**
- I see the total assigned and the count in each status.
- The summary reflects status changes without manual data edits.
- With no assignments, the summary shows zero and a helpful message.

### US-13: View my skill gaps (FR-13)
**Persona**: Employee (applies to all three roles)

As a user, I want to compare my skills with what my job role requires, so that I know what to develop.

**Acceptance criteria**
- I see every required skill with its required level, my current level, and whether it is met or a gap.
- A required skill that is not on my profile is a gap, shown as not recorded.
- Gaps are marked with text or an icon, not colour alone.
- Each gap lists the active programs linked to that skill, or says that none is available. A program already assigned to me shows its status.
- With no job role, or a job role with no required skills, I see a message that explains this.
- Changes to my profile, the requirements, or my job role show the next time I load the dashboard. Completing training alone does not close a gap.

## Manager

### US-06: View my team (FR-6)
**Persona**: Manager

As a manager, I want to see my direct reports, so that I can choose whom to review or train.

**Acceptance criteria**
- I see only active employees who have me as their manager.
- With no direct reports, I see a helpful empty state.
- A user with the Employee role cannot open the team view.

### US-07: Assign training to a team member (FR-7)
**Persona**: Manager

As a manager, I want to assign a catalog program to a direct report, so that they know what to complete.

**Acceptance criteria**
- The new assignment appears for that employee with status Not started.
- I cannot assign to someone outside my team.
- A program that does not exist or is inactive cannot be assigned.
- A program the employee already has assigned cannot be assigned again.

### US-08: Review a team member's skills and progress (FR-8)
**Persona**: Manager

As a manager, I want to review a direct report's skills and training progress, so that I can plan their development.

**Acceptance criteria**
- I see their skills with levels and their assignments with statuses.
- The view is read-only for skills and progress.
- Requests for employees outside my team are denied.

### US-14: Review my team's skill gaps (FR-14)
**Persona**: Manager

As a manager, I want to see my direct reports' skill gaps with a team summary, so that I can decide where to focus training.

**Acceptance criteria**
- I can open each active direct report and see their required and current levels, gaps, and suggested programs.
- The summary shows how many meet all requirements and which skills are most often short.
- People with no job role, or a job role with no required skills, are listed separately and not counted as meeting requirements.
- With no direct reports, I see a helpful empty state.
- Requests for anyone outside my team are denied, and a user with the Employee role cannot see other people's gaps.

### US-15: Assign a suggested program (FR-15)
**Persona**: Manager

As a manager, I want to assign a suggested program from a report's gaps, so that I can act on a gap straight away.

**Acceptance criteria**
- The new assignment appears for that employee with status Not started.
- A program already assigned shows its status instead of an assign action.
- The assignment rules in US-07 apply, and a refusal shows a clear message.

## Administrator

### US-09: Manage departments (FR-10)
**Persona**: Administrator

As an administrator, I want to create, view, rename, and delete departments, so that the organisation structure is accurate.

**Acceptance criteria**
- Changes appear wherever departments are listed or selected.
- A blank or duplicate name is rejected.
- A department that still has employees cannot be deleted.
- Non-administrators cannot manage departments.

### US-10: Manage employees (FR-9)
**Persona**: Administrator

As an administrator, I want to create, update, and deactivate employees and set their role, department, and manager, so that people have the right access.

**Acceptance criteria**
- A new employee can sign in with the initial password I set.
- Changing someone's manager changes who can view and assign training to them.
- Duplicate or invalid emails are rejected.
- Only an active user with the Manager role can be set as a manager.
- I cannot deactivate my own account.
- Non-administrators cannot manage employees.

### US-11: Manage the skills catalog (FR-11)
**Persona**: Administrator

As an administrator, I want to create, view, update, and delete skill definitions, so that everyone uses consistent skill names.

**Acceptance criteria**
- New skills can be selected in profiles, linked to programs, and required by job roles.
- A blank or duplicate name is rejected.
- A skill used by a profile, program, or job role cannot be deleted.
- Non-administrators cannot manage the catalog.

### US-12: Manage training programs (FR-12)
**Persona**: Administrator

As an administrator, I want to create, view, update, and retire training programs, so that managers can assign current training.

**Acceptance criteria**
- A program has a title, a description, and optional linked skills.
- A blank title is rejected.
- A program with no assignments can be deleted.
- A program with assignments can only be made inactive, which keeps existing assignments and history.
- Non-administrators cannot manage programs.

### US-16: Manage job roles and requirements (FR-16)
**Persona**: Administrator

As an administrator, I want to create, view, update, and delete job roles and their required skills, so that expectations for each position are clear.

**Acceptance criteria**
- Each required skill comes from the skills catalog and has a minimum level from Beginner to Expert.
- A blank or duplicate name is rejected, ignoring case.
- The same skill cannot be required twice in one job role.
- A job role assigned to any employee cannot be deleted.
- Non-administrators cannot manage job roles.

### US-17: Assign job roles to employees (FR-17)
**Persona**: Administrator

As an administrator, I want to assign, change, or remove an employee's job role, so that each person is compared against the right requirements.

**Acceptance criteria**
- A user has at most one job role, and may have none.
- Changing the job role changes the gaps shown for that person.
- Changing a job role does not change the person's access role, skills, or assignments.
- Non-administrators cannot assign job roles.

### US-18: Review skill gaps across the organisation (FR-18)
**Persona**: Administrator

As an administrator, I want to see everyone's skill gaps with an organisation summary, so that I can plan development and catalog needs.

**Acceptance criteria**
- I can open any active user and see their required and current levels, gaps, and suggested programs.
- The summary counts active users only and shows how many meet all requirements and which skills are most often short.
- People with no job role, or a job role with no required skills, are listed separately.
- I cannot assign programs from the dashboard.
- Non-administrators cannot see organisation-wide gaps.

## Assumptions to confirm

Carried from version 1:
- Four proficiency levels (US-02).
- No duplicate assignment of the same program to one employee (US-07).
- Departments and skills in use cannot be deleted; assigned programs are made inactive instead (US-09, US-11, US-12).
- The administrator sets each new employee's initial password (US-10).

New in version 2:
- A job role assigned to anyone, including a deactivated employee, cannot be deleted (US-16).
- The administrator's list of individual gaps, like the summary, shows active users only (US-18).
