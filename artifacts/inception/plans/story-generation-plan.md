# Story Generation Plan

Scope: Warranty & Service Management Platform (FR-1 to FR-9, FR-10 none). Workflow type: Simple.

## Approach Options
- **Persona-Based**: grouped by Customer, Technician, Admin. Easy to read per role; may hide cross-role flow.
- **User Journey-Based**: follows the request lifecycle end to end. Shows flow; roles are mixed.
- **Feature-Based**: grouped by FR. Maps directly to requirements; less user-centred.

## Questions

## Question 1
Which breakdown approach should the stories follow?

A) Persona-based (grouped by Customer, Technician, Admin) (Recommended)

B) User journey-based (request lifecycle)

C) Feature-based (by FR)

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Persona-based (grouped by Customer, Technician, Admin) (Recommended)

## Question 2
How detailed should acceptance criteria be?

A) Concise Given/When/Then, 2-4 per story (Recommended)

B) Bullet-point checklist only

C) Detailed Given/When/Then including edge cases

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Concise Given/When/Then, 2-4 per story (Recommended)

## Execution Checklist
- [ ] Generate personas.md (Customer, Technician, Admin)
- [ ] Generate stories.md with INVEST stories, headings `### US-<n>: <title> (<FR ids>)`, no persona names in titles
- [ ] Add acceptance criteria to each story
- [ ] Map personas and FRs to stories
