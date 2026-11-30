# Build and Test Summary

Instructions only; nothing has been executed in this phase. Execution happens in Verify.

## Build
- **Tools**: Maven (JDK 17) for the backend, npm/Vite for the frontend
- **Commands**: `mvn clean package`, `npm run build`
- **Status**: Not yet run

## Tests (to be executed in Verify)
- **Backend**: `mvn test` (warranty unit tests, AuthFlowTest, ServiceLifecycleTest on H2)
- **Frontend**: `npm test -- --run` (Vitest)
- **Integration**: see integration-test-instructions.md (auth, product, lifecycle, access control, wiring)
- **Performance**: see performance-test-instructions.md
- **Contract/security/e2e**: covered by the integration scenarios; no separate files

## Whole-application wiring
Frontend on 5173 proxies `/api` to backend on 8080 (Vite dev proxy and nginx in Docker). `docker compose up --build` starts PostgreSQL, backend and frontend together.

## Status
- **Ready for Verification**: Yes

## Next Steps
Proceed to VERIFY to run the build, tests and primary flows in CI.
