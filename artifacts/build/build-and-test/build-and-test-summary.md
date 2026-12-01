# Build and Test Summary

Nothing has been executed in Build. Verify runs every check below.

## Checks for Verify
| # | Check | Command |
|---|-------|---------|
| 1 | Backend compile | `python -m compileall -q app tests` |
| 2 | Frontend type-check and build | `npm run build` |
| 3 | Backend unit tests with coverage | `pytest --cov=app` |
| 4 | Frontend tests | `npm test` |
| 5 | Boot against PostgreSQL | `uvicorn app.main:app --port 8000` |
| 6 | Login through the Vite proxy | `POST /api/auth/login` |
| 7 | Full donation flow | See the integration instructions, scenario 2 |
| 8 | Concurrency on PostgreSQL | Integration scenario 3 |
| 9 | Frontend-to-backend path diff | Integration, contract check |
| 10 | Performance baseline | See the performance instructions |

## Manual item
The UI has not been rendered or screenshotted. It needs a visual check against the enterprise UI baseline.

## Status
- Build: not executed
- Tests: not executed
- Ready for Verify: yes
