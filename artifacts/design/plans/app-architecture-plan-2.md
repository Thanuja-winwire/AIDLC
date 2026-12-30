# SkillTrack Application Architecture Plan — Version 2

## Scope

Component-level design for `skilltrack-api` (FastAPI) and `skilltrack-web` (React, TypeScript), covering all 18 user stories: the 12 from version 1 and US-13 to US-18, which add job roles and the skill gap analysis dashboard. Both units stay; no new unit is added. Detailed business rules follow in Functional Design.

In this plan, "role" is the access role (Employee, Manager, Administrator). "Job role" is the job position and its required skills.

## Plan

- [x] Confirm the new design decisions below
- [x] Update the component definitions with job roles, skill gap analysis and the new screens
- [x] Update the method signatures, API endpoints and shared types
- [x] Update the service definitions and orchestration
- [x] Update the dependency matrix, communication patterns and data flow
- [x] Update the consolidated application architecture, including how a version 1 database is upgraded
- [x] Validate design completeness and consistency against all 18 stories

## Decisions carried from earlier versions

| Topic | Decision |
|---|---|
| Employee features | Every signed-in user has them; Manager and Administrator roles add features on top |
| Web session | Kept for the browser tab session; a refresh keeps it, closing the tab signs out |
| API layering | Routes, then services holding business rules, then database models; no repository layer |
| Authorization | Role and active state are read from the database on each request |

## New questions for version 2

## Question 1
How should an existing version 1 database be upgraded to hold job roles without losing data? Today the API creates any missing tables when it starts, but it does not change existing tables.

A) Keep each person's job role in a new, separate table, so the existing startup step creates everything new and no upgrade command is needed (Recommended)

B) Add a job role column to the existing users table, with a small upgrade command that is run once

C) Add a job role column and introduce a database migration tool (Alembic) for this and later changes

X) Other (please describe after [Answer]: tag below)

[Answer]: A) Keep each person's job role in a new, separate table, so the existing startup step creates everything new and no upgrade command is needed (Recommended)

## Question 2
How should the skill gap dashboard be arranged in the web app?

A) One "Skill gaps" menu item with views for My gaps, Team (managers) and Organisation (administrators), showing only those the user may open (Recommended)

B) Separate menu items and pages for my gaps, team gaps and organisation gaps

C) My gaps on its own page, with team gaps added to the existing Team pages and organisation gaps added to the administrator pages

X) Other (please describe after [Answer]: tag below)

[Answer]: A) One "Skill gaps" menu item with views for My gaps, Team (managers) and Organisation (administrators), showing only those the user may open (Recommended)

## Question 3
Where should an administrator assign, change or remove an employee's job role?

A) In the existing add and edit employee form, next to department and manager (Recommended)

B) On the job role screen, by choosing which employees hold that job role

C) Both places

X) Other (please describe after [Answer]: tag below)

[Answer]: A) In the existing add and edit employee form, next to department and manager (Recommended)
