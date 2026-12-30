# Domain Entities: skilltrack-api

## Relationships

```text
Department      1 ---- 0..*  User
User (manager)  1 ---- 0..*  User (direct report)
User            1 ---- 0..*  UserSkill   0..* ---- 1  Skill
TrainingProgram 1 ---- 0..*  ProgramSkill 0..* ---- 1  Skill
User            1 ---- 0..*  Assignment  0..* ---- 1  TrainingProgram
User (assigner) 1 ---- 0..*  Assignment
```

## Entities

### User (employee record and sign-in account)

| Field | Type | Constraints |
|---|---|---|
| id | integer | Primary key |
| full_name | text | Required, 1 to 100 characters |
| email | text | Required, unique, stored in lowercase |
| password_hash | text | Required, never returned by the API |
| role | Role | `employee`, `manager` or `admin` |
| is_active | boolean | Default true |
| department_id | integer | Optional, references Department |
| manager_id | integer | Optional, references User, never the user's own id |

Users are never deleted, only deactivated, so history is kept.

`User` refers to itself (manager) and is referred to twice by `Assignment` (assignee and assigner). Each of these relationships must name its foreign key explicitly.

### Department

| Field | Type | Constraints |
|---|---|---|
| id | integer | Primary key |
| name | text | Required, 1 to 100 characters, unique ignoring case |

### Skill

| Field | Type | Constraints |
|---|---|---|
| id | integer | Primary key |
| name | text | Required, 1 to 100 characters, unique ignoring case |

### UserSkill

| Field | Type | Constraints |
|---|---|---|
| user_id | integer | References User |
| skill_id | integer | References Skill |
| level | Level | `beginner`, `intermediate`, `advanced` or `expert` |

Primary key: (user_id, skill_id).

### TrainingProgram

| Field | Type | Constraints |
|---|---|---|
| id | integer | Primary key |
| title | text | Required, 1 to 150 characters, unique ignoring case |
| description | text | Up to 2000 characters, may be empty |
| is_active | boolean | Default true |

`has_assignments` is calculated when read and is not stored.

### ProgramSkill

| Field | Type | Constraints |
|---|---|---|
| program_id | integer | References TrainingProgram |
| skill_id | integer | References Skill |

Primary key: (program_id, skill_id). Removed together with its program.

### Assignment

| Field | Type | Constraints |
|---|---|---|
| id | integer | Primary key |
| user_id | integer | Assignee, references User |
| program_id | integer | References TrainingProgram |
| assigned_by_id | integer | Manager who assigned it, references User |
| status | Status | `not_started` (default), `in_progress` or `completed` |
| assigned_at | timestamp (UTC) | Set on creation |
| updated_at | timestamp (UTC) | Set on creation and on each status change |

Unique: (user_id, program_id).

## Derived values

| Value | Definition |
|---|---|
| ProgressSummary | A user's assignment total and count per status |
| MemberOverview | A direct report's account, skills, assignments and summary |
| department_name, manager_name, assigned_by_name | Read from the related record |
