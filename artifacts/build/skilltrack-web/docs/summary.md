# Unit Summary: skilltrack-web

**Stack**: React, TypeScript, Vite, Tailwind CSS; Vitest and Testing Library. Code in `code/web/`.
**Status**: Written, not yet installed, built or run. Verification happens in the Verify phase.

## Screens by role

| Role | Screens | Stories |
|---|---|---|
| All | Sign-in, Skills, Catalog, My Training, Progress | US-01 to US-05 |
| Manager | Team list, team member review, assign training dialog | US-06 to US-08 |
| Administrator | Employees, Departments, Skills catalog, Programs | US-09 to US-12 |

## Behaviour

- Role-based sidebar and route guards; the API remains the authority on access.
- Every list has loading, empty and error states; forms open in dialogs.
- Delete, deactivate and remove actions ask for confirmation; successes show a short message.
- API error messages are shown beside the action that failed.
- Session token kept for the browser tab only.

## Local wiring

Port 5173; `/api` proxied to `http://localhost:8000`; `VITE_API_BASE_URL` overrides it
(the API's `CORS_ORIGINS` must then include the web address).

## Things to check in Verify

- `npm install`, `npm run build` (typecheck) and `npm test` pass.
- Start API and web together; sign in as each demo role and exercise the main flows.
- Look at the rendered screens (layout, spacing, states, narrow widths) — not checked during code generation.
