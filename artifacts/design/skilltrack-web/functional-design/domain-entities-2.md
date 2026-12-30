# Domain Entities: skilltrack-web (Version 2)

The web app stores no business data. It holds what the API returns for the screen being shown. Field lists are defined in `component-methods-2.md`.

## Session

| Item | Where | Notes |
|---|---|---|
| Token | Browser tab storage | Stored only if it contains valid bearer token characters; cleared on sign-out or expiry |
| User | Memory | Restored from the API after a refresh |
| Notice | Memory | Why the user is back at sign-in |

## View data by screen

| Screen | Data |
|---|---|
| Progress | ProgressSummary |
| Skills | UserSkill list, Skill list |
| Catalog | Program list (active) |
| My Training | Assignment list |
| Team | User list (direct reports) |
| Team member | MemberOverview |
| Employees | User list, now with job role |
| Employee form | Department, User and JobRole lists |
| Departments, Skills catalog | Named item list |
| Programs | Program list (all), Skill list |
| Job roles *(new)* | JobRole list, Skill list |
| My gaps, person gaps *(new)* | GapReport |
| Team and organisation gaps *(new)* | GapOverview |

## Screen state

| State | Use |
|---|---|
| Loading, loaded, failed | Every screen that loads data; reload keeps the current content visible |
| Open dialog | Add, edit or confirm |
| Form values, field errors | Checked before sending |
| Busy | Stops repeat submissions |
| Action error | The API message, shown next to the form or action |
| Success message | Short notice that disappears after a few seconds |

## Labels

| Value | Shown as |
|---|---|
| Access roles | Employee, Manager, Administrator |
| Levels | Beginner, Intermediate, Advanced, Expert |
| Statuses | Not started, In progress, Completed |
| No current level | Not recorded |
