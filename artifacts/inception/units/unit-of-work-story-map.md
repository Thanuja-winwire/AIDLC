# SkillTrack Story to Unit Map

| Story | Title | `skilltrack-api` | `skilltrack-web` |
|---|---|---|---|
| US-01 | Sign in to SkillTrack | Credentials, tokens, deactivated-account block | Sign-in screen, session, role navigation |
| US-02 | Maintain my skills profile | Profile rules and storage | Skills profile screen |
| US-03 | Browse the training catalog | Active program listing | Catalog screen with empty state |
| US-04 | Update progress on assigned training | Ownership and status rules | My training screen |
| US-05 | See my development progress | Counts by status | Progress summary |
| US-06 | View my team | Direct-report scoping | Team screen |
| US-07 | Assign training to a team member | Team, active-program, and duplicate checks | Assignment form |
| US-08 | Review a team member's skills and progress | Team-scoped read access | Read-only member view |
| US-09 | Manage departments | Department rules and deletion guard | Department admin screen |
| US-10 | Manage employees | Account, role, manager, and deactivation rules | Employee admin screen |
| US-11 | Manage the skills catalog | Uniqueness and deletion guard | Skills admin screen |
| US-12 | Manage training programs | Delete or retire rules | Program admin screen |

## Coverage

All 12 stories are assigned, and each one needs both units. A story is complete only when the API part and the web part both work together.
