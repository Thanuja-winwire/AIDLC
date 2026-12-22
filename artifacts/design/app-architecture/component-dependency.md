# Component Dependencies and API Contract

## Dependency Matrix (API)

| Component | Depends on |
|---|---|
| Routes | Validation, services, `requireUser` |
| AuthService | Persistence |
| DecisionService | Persistence, Scoring |
| ContentService | Persistence, DecisionService |
| LifecycleService | Persistence, DecisionService, Scoring |
| Scoring | None |

Web app: pages depend on the Auth Context, API Client and UI Kit. Only the API Client makes HTTP calls.

## Data Flow

```text
+---------+      +-------------+      +-------------+      +--------+
| Browser | ---> | Vite server | ---> | Express API | ---> | SQLite |
| (React) | <--- | /api proxy  | <--- | (port 3001) | <--- |  file  |
+---------+      +-------------+      +-------------+      +--------+
```

The browser talks to the web server on port 5173, which forwards `/api` to `http://localhost:3001`. Both share one origin, so no cross-origin setup is needed.

## Endpoints

All paths below are literal. Everything except register and login requires a session.

| Method | Path | Body | Success |
|---|---|---|---|
| POST | `/api/auth/register` | `{ email, password }` | 201 `{ user }` |
| POST | `/api/auth/login` | `{ email, password }` | 200 `{ user }` |
| POST | `/api/auth/logout` | none | 204 |
| GET | `/api/auth/me` | none | 200 `{ user }` |
| GET | `/api/decisions` | none | 200 `{ decisions }` |
| POST | `/api/decisions` | `{ title, description? }` | 201 `{ decision }` |
| GET | `/api/decisions/:id` | none | 200 `{ decision }` |
| PATCH | `/api/decisions/:id` | `{ title?, description? }` | 200 `{ decision }` |
| DELETE | `/api/decisions/:id` | none | 204 |
| POST | `/api/decisions/:id/options` | `{ name }` | 201 `{ decision }` |
| PATCH | `/api/decisions/:id/options/:optionId` | `{ name }` | 200 `{ decision }` |
| DELETE | `/api/decisions/:id/options/:optionId` | none | 200 `{ decision }` |
| POST | `/api/decisions/:id/options/:optionId/points` | `{ type, text }` | 201 `{ decision }` |
| PATCH | `/api/decisions/:id/options/:optionId/points/:pointId` | `{ text }` | 200 `{ decision }` |
| DELETE | `/api/decisions/:id/options/:optionId/points/:pointId` | none | 200 `{ decision }` |
| POST | `/api/decisions/:id/criteria` | `{ name, weight }` | 201 `{ decision }` |
| PATCH | `/api/decisions/:id/criteria/:criterionId` | `{ name?, weight? }` | 200 `{ decision }` |
| DELETE | `/api/decisions/:id/criteria/:criterionId` | none | 200 `{ decision }` |
| PUT | `/api/decisions/:id/options/:optionId/ratings/:criterionId` | `{ value }` | 200 `{ decision }` |
| POST | `/api/decisions/:id/final` | `{ optionId, rationale?, reviewDate }` | 200 `{ decision }` |
| POST | `/api/decisions/:id/reopen` | none | 200 `{ decision }` |
| POST | `/api/decisions/:id/review` | `{ outcome, successRating, lessons? }` | 200 `{ decision }` |

## Data Types

```ts
type User = { id: string; email: string };
type Status = 'open' | 'decided' | 'reviewed';
type ReviewState = 'none' | 'due' | 'overdue';

type DecisionSummary = {
  id: string; title: string; status: Status;
  reviewDate: string | null; reviewState: ReviewState; updatedAt: string;
};
type Point = { id: string; type: 'pro' | 'con'; text: string };
type Criterion = { id: string; name: string; weight: number };
type OptionView = {
  id: string; name: string; points: Point[];
  ratings: Record<string, number>; // keyed by criterion id
  total: number; percentage: number | null;
  complete: boolean; isHighest: boolean;
};
type FinalRecord = {
  chosenOptionId: string; rationale: string | null;
  reviewDate: string; decidedAt: string;
  snapshot: { criteria: Criterion[]; options: OptionView[] };
};
type Review = {
  outcome: string; successRating: number;
  lessons: string | null; reviewedAt: string;
};
type DecisionDetail = DecisionSummary & {
  description: string | null;
  criteria: Criterion[]; options: OptionView[];
  final: FinalRecord | null; review: Review | null;
};
```

## Errors

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Title is required", "fields": { "title": "Title is required" } } }
```

| Status | Code | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Invalid input |
| 401 | `UNAUTHENTICATED` | No valid session |
| 401 | `INVALID_CREDENTIALS` | Wrong email or password |
| 403 | `FORBIDDEN_ORIGIN` | Change sent from an unexpected origin |
| 404 | `NOT_FOUND` | Missing, or owned by another user |
| 409 | `EMAIL_TAKEN` | Email already registered |
| 409 | `INVALID_STATUS` | Action not allowed in the current status |
| 500 | `INTERNAL_ERROR` | Unexpected failure |
