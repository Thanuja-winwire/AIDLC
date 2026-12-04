# Business Rules: Expense Tracker App

## Authentication
| ID | Rule |
|---|---|
| BR-A1 | Email is trimmed, lowercased, must be a valid format and unique |
| BR-A2 | Password minimum 8 characters, no other composition rule; stored only as a bcrypt hash |
| BR-A3 | Login failure message is always "Invalid email or password" |
| BR-A4 | JWT lifetime is 60 minutes; no refresh token; expiry -> 401 and re-login |
| BR-A5 | All endpoints except register, login, forgot and reset require a valid JWT |

## Password reset
| ID | Rule |
|---|---|
| BR-R1 | Forgot-password always returns the same success message, whether or not the email is registered |
| BR-R2 | Reset token is random, single-use, valid 1 hour, stored hashed |
| BR-R3 | Requesting a new token invalidates earlier unused tokens |
| BR-R4 | Expired or used token -> "Reset link is invalid or has expired" |
| BR-R5 | New password follows BR-A2 |

## Expense
| ID | Rule |
|---|---|
| BR-E1 | Amount is numeric, 0.01 to 9,999,999.99, at most 2 decimals |
| BR-E2 | Date is required, valid, and not in the future |
| BR-E3 | Category must be one of Food, Transport, Bills, Shopping, Entertainment, Other |
| BR-E4 | Note is optional, max 200 characters, trimmed |
| BR-E5 | A user can only view, edit or delete their own expenses; others return 404 |
| BR-E6 | Delete is permanent and requires user confirmation in the UI |

## History
| ID | Rule |
|---|---|
| BR-H1 | Page size is 10; default sort date descending |
| BR-H2 | Sort fields are date or amount only; order asc or desc |
| BR-H3 | Date range is inclusive; date_from after date_to is invalid |
| BR-H4 | Page beyond the last returns an empty items list; page < 1 is invalid |

## Summary
| ID | Rule |
|---|---|
| BR-S1 | Any month may be selected, default current month; format YYYY-MM |
| BR-S2 | Per-category amounts in a month sum exactly to the month total |
| BR-S3 | Trend covers the last 6 months including the current, zero-filled |
| BR-S4 | Recent transactions shows 5 items |

## Error format
Validation errors return 422 with per-field messages; auth errors 401; not found 404; duplicate email 409. The UI shows field errors inline and other errors in a distinct alert.
