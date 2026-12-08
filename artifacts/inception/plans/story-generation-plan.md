# Story Generation Plan

## Methodology Options
- **User Journey-Based**: stories follow workflows (place order, pickup, delivery). Good for cross-role flows; stories can span roles.
- **Feature-Based**: stories per capability (catalog, orders, payments). Maps cleanly to API modules.
- **Persona-Based**: stories grouped by role. Clear ownership, but may duplicate shared features.
- **Epic-Based**: epics per feature area with sub-stories. More structure than a Simple project needs.

## Questions

## Question 1
How should stories be organized?

A) Feature-based (one group per functional requirement FR1-FR8)

B) Persona-based (grouped by role)

C) User journey-based

D) Other (please describe after [Answer]: tag below)

[Answer]: B) Persona-based (grouped by role)

## Question 2
What story granularity do you want?

A) Coarse: about 8-10 stories, roughly one per FR

B) Medium: about 12-16 stories, splitting larger FRs (e.g. orders, delivery)

C) Fine: 20+ small stories

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Coarse: about 8-10 stories, roughly one per FR

## Question 3
How many acceptance criteria per story?

A) 2-3 (main path plus key error case)

B) 4-6 (main path, edge cases, permission checks, errors)

C) Other (please describe after [Answer]: tag below)

[Answer]: A) 2-3 (main path plus key error case)

## Question 4
How detailed should personas be?

A) Brief: role, goal, main need

B) Standard: role, goals, pain points, typical tasks

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Brief: role, goal, main need

## Mandatory Steps
- [ ] Generate personas.md (one per role), mapped to stories
- [ ] Generate stories.md in the required body template (Requirements, Target outcome, Acceptance Criteria AC1..ACn, Definition of Done)
- [ ] Ensure INVEST criteria and cross-check that every FR1-FR8 is covered
- [ ] Map personas to stories
