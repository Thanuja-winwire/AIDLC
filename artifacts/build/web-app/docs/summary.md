# Web App: Unit Summary

## Built

| Area | Contents | Stories |
|---|---|---|
| Accounts | Register, sign in, sign out, protected pages | US-1 |
| Decision list | List with loading, empty and error states, review reminders | US-2, US-3, US-9 |
| Decision page | Options with pros and cons, weighted criteria and ratings, comparison | US-4, US-5, US-6 |
| Lifecycle | Save the final decision, reopen it, record the outcome | US-7, US-8, US-10 |
| Shared | Typed API client and reusable UI components | All |

The code is in `code/frontend/`; see its README to run it, and `code/README.md` to run both parts.

## Design inputs

No separate web app functional design documents exist. The screens follow the application architecture and the approved answers in the web app functional design plan.

## Verification status

- Tests are written but have not been run, and the code has not been compiled or started.
- The screens have not been rendered or visually checked.
- The two parts have not been run together. Their ports and `/api` forwarding were matched by reading the configuration.
- There is no lock file yet, so dependency versions are resolved at install time.
