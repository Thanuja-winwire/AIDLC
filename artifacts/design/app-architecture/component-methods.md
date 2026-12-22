# Component Methods

Signatures and purpose only. Detailed business rules are defined in Functional Design. Data types are listed in `component-dependency.md`.

## Backend API

Every method that takes `userId` acts only on that user's data.

### Auth
| Method | Purpose |
|---|---|
| `register(email: string, password: string): Promise<SessionResult>` | Create an account and sign in |
| `login(email: string, password: string): Promise<SessionResult>` | Check credentials and start a session |
| `logout(token: string): Promise<void>` | End the session |
| `resolveSession(token: string): Promise<User \| null>` | Find the signed-in user |

`SessionResult` is `{ user: User; token: string; expiresAt: Date }`.

### Decisions
| Method | Purpose |
|---|---|
| `list(userId): Promise<DecisionSummary[]>` | List with status and review state |
| `create(userId, input: DecisionInput): Promise<DecisionDetail>` | Create |
| `get(userId, decisionId): Promise<DecisionDetail>` | Full view including scores |
| `update(userId, decisionId, input: Partial<DecisionInput>): Promise<DecisionDetail>` | Edit |
| `remove(userId, decisionId): Promise<void>` | Delete with all related data |
| `requireOwned(userId, decisionId): Promise<DecisionRecord>` | Ownership lookup used by other services |

### Comparison Content
Each method returns the updated `DecisionDetail`.

| Method | Purpose |
|---|---|
| `addOption(userId, decisionId, name)` | Add an option |
| `updateOption(userId, decisionId, optionId, name)` | Rename |
| `removeOption(userId, decisionId, optionId)` | Remove |
| `addPoint(userId, decisionId, optionId, type: 'pro' \| 'con', text)` | Add a pro or con |
| `updatePoint(userId, decisionId, optionId, pointId, text)` | Edit |
| `removePoint(userId, decisionId, optionId, pointId)` | Remove |
| `addCriterion(userId, decisionId, name, weight)` | Add a criterion |
| `updateCriterion(userId, decisionId, criterionId, input)` | Edit name or weight |
| `removeCriterion(userId, decisionId, criterionId)` | Remove |
| `setRating(userId, decisionId, optionId, criterionId, value)` | Set or change a rating |

### Scoring
| Method | Purpose |
|---|---|
| `scoreOptions(criteria: Criterion[], options: RatedOption[]): OptionScore[]` | Totals, percentages, completeness and highest |

### Lifecycle
| Method | Purpose |
|---|---|
| `decide(userId, decisionId, input: FinalInput): Promise<DecisionDetail>` | Save the choice and snapshot |
| `reopen(userId, decisionId): Promise<DecisionDetail>` | Return to Open |
| `recordReview(userId, decisionId, input: ReviewInput): Promise<DecisionDetail>` | Store the outcome |
| `reviewState(status, reviewDate, today): 'none' \| 'due' \| 'overdue'` | Work out highlighting |

## Web App

| Component | Method | Purpose |
|---|---|---|
| API Client | `request<T>(method, path, body?): Promise<T>` | Send a request; throw `ApiError` on failure |
| API Client | `authApi.register / login / logout / me` | Account calls |
| API Client | `decisionsApi.*` | One typed function for each decision endpoint |
| Auth Context | `useAuth(): { user, loading, login, register, logout }` | Sign-in state |
| Decision List Page | `useDecisions(): { data, loading, error, retry }` | Load the list |
| Decision Page | `useDecision(id): { data, loading, error, retry, apply }` | Load one decision; `apply` replaces it with a server response |
