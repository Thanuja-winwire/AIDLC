# Business Logic Model: skilltrack-web (Version 2)

User flows for the web app. Rule ids (WR-xx) refer to `business-rules-2.md`.

## Session

1. **Sign in**: send email and password, keep the token and user, open the first screen (WR-02).
2. **Refresh**: with a stored token, load the current user before showing a protected screen.
3. **Sign out or expiry**: clear the token and return to sign-in (WR-03).

## Loading and changing data

- A screen loads its data when opened, so it shows current results.
- A change sends one request. On success: close the dialog, show a message, reload (WR-16). On failure: keep the form and show the message (WR-15).

## Employee flows

| Flow | Steps |
|---|---|
| Maintain skills | Choose skill and level to add; change a level in the list; remove after confirmation |
| Browse catalog | View active programs and their skills |
| Update training | Change an assignment's status in My Training |
| See progress | View percentage completed and counts by status |

## Manager flows

| Flow | Steps |
|---|---|
| Review a report | Team list, open a person, view progress, skills and training |
| Assign training | On that page, choose a program in a dialog and assign |

## Administrator flows

| Flow | Steps |
|---|---|
| Employees | Add or edit in a dialog, including job role; deactivate after confirmation; reactivate |
| Departments, skills | Add and rename in a dialog; delete after confirmation |
| Programs | Add or edit in a dialog; retire; delete if never assigned |
| Job roles *(new)* | Add or edit the name and required skills in a dialog; delete if nobody has it |

## Skill gap flows (new)

| Flow | Steps |
|---|---|
| Check own gaps | Open Skill gaps, then My gaps; view each required skill and suggested programs |
| Review team | Open Skill gaps (Team view); read the summary; open a person |
| Close a gap | On the person's page, select "Assign" beside a suggested program (WR-21, WR-22) |
| Review organisation | Open Skill gaps (Organisation view); read the summary; open a person (read only) |

## Story coverage

| Story | Flow | Rules |
|---|---|---|
| US-01 | Session | WR-01 to WR-03, WR-05 |
| US-02 | Maintain skills | WR-06, WR-13 |
| US-03 | Browse catalog | WR-17 |
| US-04 | Update training | WR-15, WR-16 |
| US-05 | See progress | WR-17 |
| US-06 to US-08 | Review a report, assign training | WR-01, WR-10 |
| US-09, US-11 | Departments, skills | WR-08, WR-13, WR-15 |
| US-10 | Employees | WR-07, WR-12, WR-13 |
| US-12 | Programs | WR-09, WR-14 |
| US-13 | Check own gaps | WR-04, WR-18 to WR-20 |
| US-14 | Review team | WR-04, WR-19 |
| US-15 | Close a gap | WR-21, WR-22 |
| US-16 | Job roles | WR-11, WR-14 |
| US-17 | Employees | WR-12 |
| US-18 | Review organisation | WR-04, WR-21 |
