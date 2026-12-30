# Functional Design Plan: skilltrack-web (Version 2)

## Scope

Screen behaviour, client-side rules and view data for the web app, covering its part of US-01 to US-18. Version 2 adds the Skill gaps views, job role administration and job role selection for employees. The web design documents were not written in version 1, so they are written now and cover both existing and new screens.

## Steps

- [ ] Define view data and screen state
- [ ] Define screens, navigation and user flows for each role
- [ ] Define the Skill gaps views: My gaps, Team and Organisation
- [ ] Define job role administration and job role selection
- [ ] Define form validation and error handling
- [ ] Define loading, empty, confirmation and success behaviour
- [ ] Define the visual approach and responsive layout
- [ ] Check every web story is covered

## Decisions carried from earlier versions

| Topic | Decision |
|---|---|
| First screen after sign-in | By role: progress summary for employees, team list for managers, employee list for administrators |
| Forms | In a dialog over the current list |
| Visual style | Clean light theme with a sidebar, an indigo accent, and card and table layouts |
| Dashboard layout | One "Skill gaps" menu item with My gaps, Team and Organisation views |
| Job role assignment | In the add and edit employee form |

## Questions

Please fill in the letter after each `[Answer]:` tag.

## Question 1
Which view should open first when someone selects "Skill gaps"?

A) The widest view for their role: Team for managers, Organisation for administrators, My gaps for employees (Recommended)

B) My gaps for everyone

X) Other (please describe after [Answer]: tag below)

[Answer]: A) The widest view for their role: Team for managers, Organisation for administrators, My gaps for employees (Recommended)

## Question 2
How should a manager or administrator open one person's gaps from the summary list?

A) On a separate page with a link back to the list, like the team member page (Recommended)

B) In a dialog over the list

X) Other (please describe after [Answer]: tag below)

[Answer]: A) On a separate page with a link back to the list, like the team member page (Recommended)

## Question 3
In what order should a person's required skills be shown?

A) Gaps first, then met skills, each sorted by name (Recommended)

B) All skills sorted by name

X) Other (please describe after [Answer]: tag below)

[Answer]: A) Gaps first, then met skills, each sorted by name (Recommended)
