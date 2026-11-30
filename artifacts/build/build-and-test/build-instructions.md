# Build Instructions

## Prerequisites
- **Backend**: JDK 17, Maven 3.9+
- **Frontend**: Node 20+, npm
- **Database**: PostgreSQL 15+ (or Docker). Tests use in-memory H2.
- **Environment variables** (see `code/.env.example`): `DB_URL`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`
- **System**: 4 GB RAM, 2 GB disk

## Build Steps

### 1. Install Dependencies
```bash
cd code/backend && mvn dependency:resolve
cd ../frontend && npm install
```

### 2. Configure Environment
```bash
cd code
cp .env.example .env   # edit values; set a JWT_SECRET of 32+ chars
```

### 3. Build All Units
```bash
cd code/backend && mvn clean package
cd ../frontend && npm run build
```
This is the compile gate: `mvn` must compile cleanly and the Vite build must succeed before any runtime checks.

### 4. Verify Build Success
- **Expected**: `BUILD SUCCESS` from Maven; Vite writes `code/frontend/dist`.
- **Artifacts**: `code/backend/target/*.jar`, `code/frontend/dist/`
- **Acceptable warnings**: Vite chunk size notes, Maven deprecation notes.

### 5. Start Everything Together
Option A (Docker): `cd code && docker compose up --build` — frontend at http://localhost:5173, backend at http://localhost:8080, PostgreSQL included.

Option B (local):
```bash
# terminal 1
cd code/backend && java -jar target/*.jar
# terminal 2
cd code/frontend && npm run dev
```
Vite proxies `/api` to `http://localhost:8080`, so ports connect by default. Connection is confirmed when `http://localhost:5173/api/auth/login` reaches the backend (a 400/401 JSON error body, not a connection error).

## Troubleshooting

### Dependency errors
- **Cause**: network or stale cache. **Solution**: `mvn -U dependency:resolve`; `rm -rf node_modules && npm install`.

### Compilation errors
- **Cause**: wrong JDK. **Solution**: confirm `java -version` is 17+.

### Backend cannot connect to database
- **Cause**: wrong `DB_URL` or Postgres not running. **Solution**: start Postgres or use docker compose.
