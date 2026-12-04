# Component Dependencies

## Matrix (row depends on column)
| | Security | DB/Models | EmailService | Config |
|---|---|---|---|---|
| AuthService | Y | Y | Y | Y |
| ExpenseService | - | Y | - | - |
| SummaryService | - | Y | - | - |
| EmailService | - | - | - | Y |
| Routers | Y (current user) | - | - | - |

Routers depend on their services; services never depend on routers.

## Communication
- Browser -> React app -> fetch (JSON, Bearer JWT) -> FastAPI routers -> services -> SQLAlchemy -> SQLite.
- Reset email: AuthService -> EmailService -> SMTP (or console log).

## Data flow
```
React page -> useHook -> ApiClient -> Router -> Service -> Model -> SQLite
                                         ^                          |
                                         +---- response schema <----+
```

## Frontend
Pages use hooks; hooks use ApiClient; AuthContext supplies the token to ApiClient. Dashboard widgets receive data from useSummary and useExpenses.
