# Test Results Summary

**Pipeline run:** https://github.com/Thanuja-winwire/AIDLC/actions/runs/46624037081 (succeeded)

| Suite | Tests | Passed | Failed | Errors | Skipped |
|---|---|---|---|---|---|
| Backend pytest | 31 | 31 | 0 | 0 | 0 |

| Module | Tests |
|---|---|
| test_auth | 9 |
| test_fees | 6 |
| test_parking_flow | 11 |
| test_security | 5 |

| Gate | Result |
|---|---|
| Backend compile (`compileall app`) | Passed |
| Frontend `npm run build` | Passed |

Not run: frontend tests (none exist), and the integration and performance steps from the build instructions (booting the servers, exercising flows through the Vite proxy, load and concurrency checks). The CI pipeline does not run them.
