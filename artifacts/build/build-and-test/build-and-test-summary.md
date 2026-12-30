# Build and Test Summary

These are instructions only. Nothing has been installed, built or run in the Build phase; Verify executes them.

## Units
| Unit | Build | Unit tests |
|---|---|---|
| `code/api` | `pip install -r requirements.txt`, `python -m compileall app` | `pytest --cov=app` |
| `code/web` | `npm install`, `npm run build` (typecheck + bundle) | `npm test` |

## Verify should check
1. Both units build clean (compile and typecheck gates come before tests).
2. All unit tests pass in both units.
3. Integration scenarios in `integration-test-instructions.md`, in order: contract paths, sign-in for all roles, a real read and write per entity, browser flow.
4. A light performance smoke check per `performance-test-instructions.md`.
5. Screens looked at on screen (not yet visually checked), against the styling baseline: states, hierarchy, responsiveness.

## Whole-application wiring
API on port 8000, web on port 5173 with a dev proxy of `/api` to the API. CORS allows `http://localhost:5173`. Start the API first, then the web app.

## Status
- **Build / tests**: not yet run
- **Ready for Verification**: Yes
