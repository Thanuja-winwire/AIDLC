# Code Generation Plan: Web App

**Unit**: `web-app` (second of two) in `code/frontend/`
**Project**: Greenfield. This plan is the single source of truth for generating this unit.

## Unit Context

- **Stories**: US-1 to US-10
- **Depends on**: `backend-api`. Its real routes and types are read before the client is written
- **Design inputs**: the application architecture documents and the approved answers in `web-app-functional-design-plan.md`. No separate web app functional design documents exist
  - Decision page tabs: Options, Scoring, Compare, Decide (Review sits inside Decide)
  - Ratings and weights save on each change, with a visible saving or error message
  - On phones, the comparison table scrolls sideways with criteria names kept in view
- **Local wiring**: port 5173; `/api` is forwarded to `http://localhost:3001`
- **Stack**: React, TypeScript, Vite, Tailwind CSS, React Router, Vitest with Testing Library
- **Figma**: none

## Steps

- [x] **Step 1: Foundation** (US-1 to US-10): project setup, styling, typed API client, sign-in state and shared UI components, with unit tests
- [x] **Step 2: Screens** (US-1 to US-10): sign-in pages, decision list, decision page and its tabs, with empty, loading, error and locked states, and tests
- [ ] **Step 3: Documentation**: setup guides and unit summary (`artifacts/build/web-app/docs/summary.md`)

**Visual check**: commands are not run during Code Generation, so screens are not rendered or screenshotted at this stage. The Build and Test instructions will include a visual check of each screen, and it is reported as not done until performed.

## File to User Story Map

| File path | User stories |
|-----------|--------------|
| code/frontend/package.json | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/frontend/tsconfig.json | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/frontend/vite.config.ts | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/frontend/tailwind.config.js | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/frontend/postcss.config.js | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/frontend/src/index.css | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/frontend/src/vite-env.d.ts | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/frontend/src/api/types.ts | US-2: Create and manage decisions (FR-3); US-6: Compare options side by side (FR-9, FR-10); US-7: Save my final decision (FR-11, FR-12); US-10: Record the outcome (FR-14) |
| code/frontend/src/api/client.ts | US-1: Register, sign in and sign out (FR-1, FR-2); US-2: Create and manage decisions (FR-3) |
| code/frontend/src/api/auth.ts | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/frontend/src/api/decisions.ts | US-2: Create and manage decisions (FR-3); US-3: See my decision list (FR-4); US-4: Add options with pros and cons (FR-5, FR-6); US-5: Define weighted criteria and rate options (FR-7, FR-8); US-7: Save my final decision (FR-11, FR-12); US-8: Reopen a decision (FR-12); US-10: Record the outcome (FR-14) |
| code/frontend/src/auth/AuthContext.tsx | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/frontend/src/auth/ProtectedRoute.tsx | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/frontend/src/lib/format.ts | US-7: Save my final decision (FR-11, FR-12); US-9: Notice reviews that are due (FR-13) |
| code/frontend/src/components/ui/Button.tsx | US-1: Register, sign in and sign out (FR-1, FR-2); US-2: Create and manage decisions (FR-3) |
| code/frontend/src/components/ui/Field.tsx | US-1: Register, sign in and sign out (FR-1, FR-2); US-2: Create and manage decisions (FR-3) |
| code/frontend/src/components/ui/Card.tsx | US-2: Create and manage decisions (FR-3); US-3: See my decision list (FR-4) |
| code/frontend/src/components/ui/Badge.tsx | US-3: See my decision list (FR-4); US-9: Notice reviews that are due (FR-13) |
| code/frontend/src/components/ui/Dialog.tsx | US-2: Create and manage decisions (FR-3) |
| code/frontend/src/components/ui/Alert.tsx | US-1: Register, sign in and sign out (FR-1, FR-2); US-3: See my decision list (FR-4) |
| code/frontend/src/components/ui/Skeleton.tsx | US-3: See my decision list (FR-4) |
| code/frontend/src/components/ui/EmptyState.tsx | US-3: See my decision list (FR-4); US-6: Compare options side by side (FR-9, FR-10) |
| code/frontend/src/components/ui/Tabs.tsx | US-2: Create and manage decisions (FR-3) |
| code/frontend/tests/setup.ts | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/frontend/tests/client.test.ts | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/frontend/tests/ui.test.tsx | US-2: Create and manage decisions (FR-3) |
| code/frontend/index.html | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/frontend/src/main.tsx | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/frontend/src/App.tsx | US-1: Register, sign in and sign out (FR-1, FR-2); US-2: Create and manage decisions (FR-3) |
| code/frontend/src/components/AppShell.tsx | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/frontend/src/hooks/useDecisions.ts | US-3: See my decision list (FR-4) |
| code/frontend/src/hooks/useDecision.ts | US-2: Create and manage decisions (FR-3) |
| code/frontend/src/pages/LoginPage.tsx | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/frontend/src/pages/RegisterPage.tsx | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/frontend/src/pages/DecisionListPage.tsx | US-2: Create and manage decisions (FR-3); US-3: See my decision list (FR-4); US-9: Notice reviews that are due (FR-13) |
| code/frontend/src/pages/DecisionPage.tsx | US-2: Create and manage decisions (FR-3) |
| code/frontend/src/pages/NotFoundPage.tsx | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/frontend/src/components/decision/DecisionHeader.tsx | US-2: Create and manage decisions (FR-3); US-9: Notice reviews that are due (FR-13) |
| code/frontend/src/components/decision/OptionsEditor.tsx | US-4: Add options with pros and cons (FR-5, FR-6) |
| code/frontend/src/components/decision/CriteriaRatingsEditor.tsx | US-5: Define weighted criteria and rate options (FR-7, FR-8) |
| code/frontend/src/components/decision/ComparisonView.tsx | US-6: Compare options side by side (FR-9, FR-10) |
| code/frontend/src/components/decision/DecidePanel.tsx | US-7: Save my final decision (FR-11, FR-12); US-8: Reopen a decision (FR-12) |
| code/frontend/src/components/decision/ReviewPanel.tsx | US-10: Record the outcome (FR-14) |
| code/frontend/tests/fixtures.ts | US-2: Create and manage decisions (FR-3) |
| code/frontend/tests/AuthPages.test.tsx | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/frontend/tests/DecisionListPage.test.tsx | US-3: See my decision list (FR-4); US-9: Notice reviews that are due (FR-13) |
| code/frontend/tests/DecisionPage.test.tsx | US-2: Create and manage decisions (FR-3); US-4: Add options with pros and cons (FR-5, FR-6); US-5: Define weighted criteria and rate options (FR-7, FR-8) |
| code/frontend/tests/ComparisonView.test.tsx | US-6: Compare options side by side (FR-9, FR-10) |
| code/frontend/tests/DecidePanel.test.tsx | US-7: Save my final decision (FR-11, FR-12); US-8: Reopen a decision (FR-12); US-10: Record the outcome (FR-14) |
| code/frontend/README.md | US-1: Register, sign in and sign out (FR-1, FR-2) |
| code/README.md | US-1: Register, sign in and sign out (FR-1, FR-2) |
