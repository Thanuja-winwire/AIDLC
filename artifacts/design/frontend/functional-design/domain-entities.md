# Domain Entities - Frontend

The frontend consumes backend entities as JSON (see `design/backend/functional-design/domain-entities.md`). It holds no domain logic beyond display and form validation.

## Client-side state
- **Session**: `{token, user:{id,name,email,role}}`, stored in localStorage, exposed by AuthContext.
- **Order view model**: backend order detail as returned by `GET /orders/{id}`.
- **Form models**: RegisterForm, LoginForm, OrderForm (items rows, dates, slots), PaymentForm, FeedbackForm, ServiceForm, SlotForm, UserForm.

## Display mappings
- Status -> badge label and tone: placed (info), picked_up (info), processing (warning), ready (warning), out_for_delivery (info), delivered (success), cancelled (danger).
- Payment state -> unpaid (danger), partial (warning), paid (success).
- Money formatted with 2 decimals.
