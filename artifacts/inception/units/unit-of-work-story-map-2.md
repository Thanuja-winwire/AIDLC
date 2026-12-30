# SkillTrack Story to Unit Map — Version 2

| Story | Title | `skilltrack-api` | `skilltrack-web` |
|---|---|---|---|
| US-01 | Sign in to SkillTrack | Credentials, tokens, deactivated-account block | Sign-in screen, session, role navigation including the dashboard |
| US-02 | Maintain my skills profile | Profile rules and storage | Skills profile screen |
| US-03 | Browse the training catalog | Active program listing | Catalog screen with empty state |
| US-04 | Update progress on assigned training | Ownership and status rules | My training screen |
| US-05 | See my development progress | Counts by status | Progress summary |
| US-06 | View my team | Direct-report scoping | Team screen |
| US-07 | Assign training to a team member | Team, active-program, and duplicate checks | Assignment form |
| US-08 | Review a team member's skills and progress | Team-scoped read access | Read-only member view |
| US-09 | Manage departments | Department rules and deletion guard | Department admin screen |
| US-10 | Manage employees | Account, role, manager, and deactivation rules | Employee admin screen |
| US-11 | Manage the skills catalog | Uniqueness, and deletion guard extended to job role requirements | Skills admin screen |
| US-12 | Manage training programs | Delete or retire rules | Program admin screen |
| US-13 | View my skill gaps *(new)* | Own gap calculation and program suggestions | Own gap view with empty states |
| US-14 | Review my team's skill gaps *(new)* | Direct-report scoping and team summary | Team gap view and summary |
| US-15 | Assign a suggested program *(new)* | Existing assignment rules | Assign action on a suggested program |
| US-16 | Manage job roles and requirements *(new)* | Job role rules and deletion guard | Job role admin screen |
| US-17 | Assign job roles to employees *(new)* | One job role per employee, administrators only | Job role selection for an employee |
| US-18 | Review skill gaps across the organisation *(new)* | Administrator-only gaps and organisation summary | Organisation gap view and summary |

## Coverage

All 18 stories are assigned, and each one needs both units. A story is complete only when the API part and the web part both work together.

US-01 to US-12 must keep working as before.
