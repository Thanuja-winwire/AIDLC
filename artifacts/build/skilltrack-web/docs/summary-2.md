# skilltrack-web: Code Summary (Version 2)

Code is in `code/v2/web/`, a copy of version 1 plus the skill gap dashboard. Version 1 code is unchanged.

## Added in version 2

- **Job roles (US-16, US-17):** `JobRolesPage`, `JobRoleDialog`, job role in the employee form and list, "Job roles" menu link for administrators.
- **My gaps (US-13):** `MyGapsPage`, shared `GapReportView`, `SkillGapsLayout` with view tabs.
- **Team and organisation (US-14, US-18):** `GapOverviewView` (summary, people results, "Not compared" list), `TeamGapsPage`, `OrganisationGapsPage`, and one-person pages `TeamMemberGapsPage` and `OrganisationMemberGapsPage`.
- **Assigning (US-15):** managers see "Assign" under an unassigned suggested program on a direct report's page; it uses the existing team assignment call and reloads the report.
- **Routes:** `/gaps` (opens the widest view for the role), `/gaps/me`, `/gaps/team[/:id]` (managers), `/gaps/organisation[/:userId]` (administrators).
- **Tests:** `gaps.test.tsx`, `overview.test.tsx`, plus additions to `admin.test.tsx` and `auth.test.tsx`.

## Notes

- Gaps are calculated only by the API; the web app displays results.
- Nothing has been installed, compiled, run or viewed on screen in Build. Verify's build and tests will check this.
- No test covers the "Skill gaps" menu link or the route guards for gap pages yet.
