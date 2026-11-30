# Unit Test Execution

## Run Unit Tests

### 1. Backend
```bash
cd code/backend && mvn test
```
Covers warranty calculation unit tests plus the Spring integration tests (`AuthFlowTest`, `ServiceLifecycleTest`) on H2.

### 2. Frontend
```bash
cd code/frontend && npm test -- --run
```
Covers format helpers and status/priority/warranty badges (Vitest).

### 3. Review Results
- **Expected**: all tests pass, 0 failures.
- **Coverage**: target 70%+ on services; run `mvn verify` for the backend report if JaCoCo is configured.
- **Reports**: `code/backend/target/surefire-reports/`

### 4. Fix Failing Tests
1. Open the surefire report or Vitest output.
2. Identify failing cases and fix the code.
3. Rerun until green.
