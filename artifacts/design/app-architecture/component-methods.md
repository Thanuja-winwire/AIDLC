# Component Methods

Signatures only; business rules are detailed in Functional Design.

## AuthService
- register(email: str, password: str) -> User
- login(email: str, password: str) -> TokenResponse
- request_password_reset(email: str) -> None  (always succeeds, no user enumeration)
- reset_password(token: str, new_password: str) -> None
- get_current_user(token: str) -> User

## ExpenseService
- create(user_id, data: ExpenseCreate) -> Expense
- get(user_id, expense_id) -> Expense
- list(user_id, category?, date_from?, date_to?, sort_by, order, page, page_size) -> Page[Expense]
- update(user_id, expense_id, data: ExpenseUpdate) -> Expense
- delete(user_id, expense_id) -> None

## SummaryService
- totals(user_id) -> {all_time_total, current_month_total}
- monthly(user_id, month: "YYYY-MM") -> {month, total, by_category[]}
- by_category(user_id, month?) -> list[{category, total}]
- trend(user_id, months: int) -> list[{month, total}]

## EmailService
- send_reset_email(to: str, reset_link: str) -> None

## Security
- hash_password(pw) -> str; verify_password(pw, hash) -> bool
- create_access_token(user_id) -> str; decode_access_token(token) -> user_id
- generate_reset_token() -> (raw, hash)

## Frontend
- api.request(path, options) -> Promise<json>
- useAuth() -> {user, login, register, logout}
- useExpenses(filters) -> {data, loading, error, refetch}
- useSummary(month) -> {totals, monthly, trend, loading, error}
