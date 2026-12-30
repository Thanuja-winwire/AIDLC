# Build and Test Summary (Version 2)

These are instructions only. Nothing in version 2 has been installed, built or run in the Build phase; Verify executes them.

## Units
| Unit | Build | Unit tests |
|---|---|---|
| `code/v2/api` | `pip install -r requirements.txt`, `python -m compileall app` | `pytest --cov=app` |
| `code/v2/web` | `npm install`, `npm run build` (typecheck + bundle) | `npm test` |

## Verify should check
1. The pipeline builds and tests `code/v2/`. The version 1 pipeline was written for `code/api` and `code/web`, so its paths must be updated.
2. Both units build clean before tests run.
3. All unit tests pass in both units, including the version 1 database upgrade test.
4. Integration scenarios in `integration-test-instructions-2.md`: contract paths, sign-in, demo gap results, assign from a gap, reads, writes and rejections, upgrade, browser flow.
5. A light performance smoke check per `performance-test-instructions-2.md`.
6. Screens looked at in a browser, old and new: states, hierarchy, responsiveness.

## Whole-application wiring
API on port 8000, web on port 5173 with a dev proxy of `/api` to the API. CORS allows `http://localhost:5173`. Start the API first, then the web app.

## Known open items
- No tests for the "Skill gaps" menu link or the gap page route guards.
- Version 2 screens have not been looked at on screen.
- The SonarQube fixes made to version 1, and carried into version 2, have not been re-scanned.
- The demo password SonarQube finding is waiting for a decision.

## Status
- **Build / tests**: not yet run
- **Ready for Verification**: Yes
