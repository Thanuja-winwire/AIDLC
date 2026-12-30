# SkillTrack User Stories

12 compact stories, grouped by role, with happy-path and key denial criteria.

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
- New skills can be selected in profiles and linked to programs.
- A blank or duplicate name is rejected.
- A skill used by a profile or program cannot be deleted.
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

## Assumptions to confirm

The requirements did not specify these, so the stories assume them:
- Four proficiency levels (US-02).
- No duplicate assignment of the same program to one employee (US-07).
- Departments and skills in use cannot be deleted; assigned programs are made inactive instead (US-09, US-11, US-12).
- The administrator sets each new employee's initial password (US-10).
