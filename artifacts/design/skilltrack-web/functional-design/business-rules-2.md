# Business Rules: skilltrack-web (Version 2)

These are screen rules. The API remains the authority for every business rule and permission.

## Access and navigation

| Id | Rule |
|---|---|
| WR-01 | Menu items and routes are shown only to access roles that may use them. Opening a forbidden route goes to the role's first screen. |
| WR-02 | First screen after sign-in: Progress for employees, Team for managers, Employees for administrators. |
| WR-03 | An expired or rejected session returns to sign-in with a short explanation. |
| WR-04 | "Skill gaps" opens Team for managers, Organisation for administrators and My gaps for employees. |

## Forms

| Id | Rule |
|---|---|
| WR-05 | Sign-in: email and password are required. |
| WR-06 | Add skill: a skill must be chosen. Skills already on the profile are not offered. |
| WR-07 | Employee: full name and a well-formed email are required; a new account needs a password of at least 8 characters. Only active managers, other than the person edited, are offered as manager. |
| WR-08 | Department and skill names are required, up to 100 characters. |
| WR-09 | Program titles are required, up to 150 characters. |
| WR-10 | Assign training: a program must be chosen. |
| WR-11 | Job role: the name is required, up to 100 characters. Every skill row needs a skill and a level. A skill chosen in one row is not offered in others. No rows is allowed. |
| WR-12 | Edit forms send only what changed for employees. "No job role" removes the job role. |

## Actions and messages

| Id | Rule |
|---|---|
| WR-13 | Delete, deactivate and remove ask for confirmation. |
| WR-14 | Delete is not offered for a program with assignments or a job role that anyone has. |
| WR-15 | API error messages are shown next to the form or action that failed. |
| WR-16 | Successful changes show a short message and refresh the list. |
| WR-17 | Every list has loading, empty and error states, with "Try again" on a load error. |

## Skill gaps

| Id | Rule |
|---|---|
| WR-18 | The web app displays the API's results. It does not decide whether a skill is met. |
| WR-19 | Met and gap are shown with text and an icon, not colour alone. |
| WR-20 | A person's skills are listed gaps first, then met, each by name. |
| WR-21 | "Assign" appears only in a manager's view of a direct report, for a suggested program not yet assigned. Otherwise an assigned program shows its status. |
| WR-22 | Assigning needs no confirmation. The report reloads afterwards, so the same program under another gap also shows its status. |
