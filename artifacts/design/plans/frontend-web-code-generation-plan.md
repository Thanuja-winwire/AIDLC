# Code Generation Plan: frontend-web

Single source of truth for generating unit 2. Code lives in `code/frontend/`.

## Unit Context
- **Stack**: React 18, TypeScript, Vite, Tailwind CSS, react-router, lucide-react icons, vitest.
- **Depends on**: backend-api (generated first). Dev server runs on port 5173 and proxies `/api` to `http://localhost:8000`, so no manual wiring is needed.
- **Design**: role-based navigation (Admin, Attendant, Customer). Role-aware pages are shared where the screen is the same (vehicles, reservations, sessions, violations, occupancy).
- **UI baseline**: Tailwind with a consistent indigo accent, neutral scale, semantic status badges, designed empty, loading and error states, responsive layout, `data-testid` on interactive elements. No Figma links exist.
- **Stories**: US-1 to US-17.

## Steps
- [ ] **Step 1 - Foundation**: project config, API client, types, auth context, shared UI kit, layout and routing.
- [ ] **Step 2 - Screens**: login/register, Admin screens (users, areas and slots, rates, reports), occupancy, and the role-aware vehicles, reservations, sessions and violations screens.
- [ ] **Step 3 - Tests and documentation**: unit tests for formatting helpers, root README with whole-application start instructions.

## File to User Story Map

| File path | User stories |
|-----------|--------------|
| code/frontend/package.json | US-14: Register and log in (FR-1) |
| code/frontend/vite.config.ts | US-14: Register and log in (FR-1) |
| code/frontend/tsconfig.json | US-14: Register and log in (FR-1) |
| code/frontend/index.html | US-14: Register and log in (FR-1) |
| code/frontend/postcss.config.js | US-14: Register and log in (FR-1) |
| code/frontend/tailwind.config.js | US-14: Register and log in (FR-1) |
| code/frontend/.gitignore | US-14: Register and log in (FR-1) |
| code/frontend/src/main.tsx | US-14: Register and log in (FR-1) |
| code/frontend/src/index.css | US-14: Register and log in (FR-1) |
| code/frontend/src/App.tsx | US-14: Register and log in (FR-1); US-1: Manage user accounts (FR-1) |
| code/frontend/src/types.ts | US-14: Register and log in (FR-1); US-1: Manage user accounts (FR-1) |
| code/frontend/src/api/client.ts | US-14: Register and log in (FR-1); US-1: Manage user accounts (FR-1) |
| code/frontend/src/auth/AuthContext.tsx | US-14: Register and log in (FR-1) |
| code/frontend/src/components/ui.tsx | US-14: Register and log in (FR-1); US-2: Manage parking areas (FR-2) |
| code/frontend/src/components/Layout.tsx | US-14: Register and log in (FR-1) |
| code/frontend/src/lib/format.ts | US-10: Record vehicle exit and fee (FR-5, FR-6); US-17: View my history, fees and violations (FR-5, FR-6, FR-7) |
| code/frontend/src/lib/format.test.ts | US-10: Record vehicle exit and fee (FR-5, FR-6) |
| code/frontend/src/pages/Login.tsx | US-14: Register and log in (FR-1) |
| code/frontend/src/pages/Register.tsx | US-14: Register and log in (FR-1) |
| code/frontend/src/pages/Users.tsx | US-1: Manage user accounts (FR-1) |
| code/frontend/src/pages/Areas.tsx | US-2: Manage parking areas (FR-2); US-3: Manage parking slots (FR-2) |
| code/frontend/src/pages/Rates.tsx | US-4: Configure hourly rates (FR-6) |
| code/frontend/src/pages/Reports.tsx | US-6: View occupancy and revenue reports (FR-8) |
| code/frontend/src/pages/Occupancy.tsx | US-13: View current occupancy (FR-8); US-6: View occupancy and revenue reports (FR-8) |
| code/frontend/src/pages/Vehicles.tsx | US-7: Register a vehicle for a customer (FR-3); US-15: Manage my vehicles (FR-3) |
| code/frontend/src/pages/Reservations.tsx | US-8: Create and cancel reservations on behalf of customers (FR-4); US-16: Reserve a slot (FR-4) |
| code/frontend/src/pages/Sessions.tsx | US-9: Record vehicle entry (FR-5); US-10: Record vehicle exit and fee (FR-5, FR-6); US-11: Record payments (FR-6); US-17: View my history, fees and violations (FR-5, FR-6, FR-7) |
| code/frontend/src/pages/Violations.tsx | US-5: Waive violations (FR-7); US-12: Log and settle violations (FR-7); US-17: View my history, fees and violations (FR-5, FR-6, FR-7) |
| code/README.md | US-14: Register and log in (FR-1) |
