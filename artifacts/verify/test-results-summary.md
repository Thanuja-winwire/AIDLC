# Test Results Summary

Run 52695266840: succeeded.

| Suite | Tests | Passed | Failed | Skipped |
|---|---|---|---|---|
| API (pytest) | 70 | 70 | 0 | 0 |
| Web: API client | 6 | 6 | 0 | 0 |
| Web: sign-in and role access | 5 | 5 | 0 | 0 |
| Web: administrator screens | 13 | 13 | 0 | 0 |
| Web: employee screens | 11 | 11 | 0 | 0 |
| Web: manager screens | 7 | 7 | 0 | 0 |
| **Total** | **112** | **112** | **0** | **0** |

The integration scenarios ran as a separate pipeline step and passed; they are not counted above.

## Earlier runs
Two earlier runs failed at the web unit tests. The second (52694716590) showed 38 web tests passing and 4 failing. The cause was ambiguous text lookups in the tests, fixed in commit 427cd84.

## Warnings
The web tests print React Router notices about upcoming version 7 behaviour. They do not affect results.
