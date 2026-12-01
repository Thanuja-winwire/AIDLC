# Story Generation Plan

Please fill in each `[Answer]:` tag with a letter.

## Story Breakdown Options
- **User Journey-Based**: stories follow end-to-end workflows (post, request, approve, deliver). Good for flow clarity.
- **Persona-Based**: grouped by role. Easy to read per role, but cross-role flows are split.
- **Feature-Based**: grouped by functional requirement (FR1-FR10). Maps directly to the spec.
- **Hybrid**: grouped by persona, ordered along the journey.

## Questions

## Question 1
How should stories be organized?

A) Persona-based (grouped by Donor, NGO, Volunteer, Admin)

B) Feature-based (grouped by FR1-FR10)

C) User journey-based

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Persona-based (grouped by Donor, NGO, Volunteer, Admin)

## Question 2
What story granularity do you want?

A) Coarse: about 10-12 stories, one per major capability

B) Medium: about 16-22 stories, one per user action

C) Fine: 25+ small stories

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Coarse: about 10-12 stories, one per major capability

## Question 3
Which acceptance criteria format?

A) Given/When/Then

B) Bullet checklist

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Given/When/Then

## Question 4
Should stories include edge cases (for example two volunteers claiming at once, requesting more than remaining quantity, expired listing)?

A) Yes, as acceptance criteria within the relevant stories

B) Yes, as separate dedicated stories

C) Happy path only

D) Other (please describe after [Answer]: tag below)

[Answer]: B) Yes, as separate dedicated stories

## Mandatory Artifacts Checklist
- [ ] Generate personas.md (Donor, NGO, Volunteer, Admin)
- [ ] Generate stories.md with INVEST stories, headings `### US-<n>: <title> (<FR ids>)`
- [ ] Include acceptance criteria for each story
- [ ] Map personas to stories
