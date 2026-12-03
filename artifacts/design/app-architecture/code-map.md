# Code Map

## Files
```
backend/requirements.txt              # fastapi, uvicorn, sqlalchemy, pydantic, passlib[bcrypt], python-jose, pytest, httpx, email-validator
backend/.env.example                  # DATABASE_URL, SECRET_KEY, TOKEN_EXPIRE_MINUTES
backend/app/__init__.py
backend/app/main.py                   # app factory, CORS, registers routers, startup seeds admin
backend/app/config.py                 # settings from env
backend/app/database.py               # engine, SessionLocal, Base, get_db
backend/app/security.py               # hash/verify password, JWT, get_current_user, require_roles
backend/app/models.py                 # all SQLAlchemy models
backend/app/schemas.py                # all Pydantic schemas
backend/app/routers/__init__.py
backend/app/routers/auth.py           # /api/auth
backend/app/routers/users.py          # /api/users
backend/app/routers/customers.py      # /api/customers
backend/app/routers/services.py       # /api/services
backend/app/routers/slots.py          # /api/slots
backend/app/routers/orders.py         # /api/orders, status, payments
backend/app/routers/tasks.py          # /api/tasks
backend/app/routers/feedback.py       # /api/feedback
backend/app/routers/reports.py        # /api/reports/overview
backend/app/services/__init__.py
backend/app/services/order_service.py # create/reschedule/cancel orders
backend/app/services/status_service.py# transitions + history
backend/app/services/payment_service.py
backend/tests/conftest.py             # test client, in-memory DB, user fixtures
backend/tests/test_auth_api.py
backend/tests/test_orders_api.py
backend/tests/test_status_api.py
backend/tests/test_payments_api.py
backend/tests/test_tasks_feedback_api.py
frontend/package.json                 # react, react-router-dom, vite, vitest, testing-library
frontend/vite.config.js               # proxy /api -> http://localhost:8000
frontend/index.html
frontend/src/main.jsx
frontend/src/App.jsx                  # routes + role guards
frontend/src/api.js                   # fetch wrapper
frontend/src/AuthContext.jsx
frontend/src/styles.css               # design tokens + components
frontend/src/components/ui.jsx        # Button, Card, Badge, Spinner, EmptyState, ErrorBanner, Table
frontend/src/components/Layout.jsx    # role nav shell
frontend/src/pages/Login.jsx
frontend/src/pages/Register.jsx
frontend/src/pages/admin/Users.jsx
frontend/src/pages/admin/Catalog.jsx
frontend/src/pages/admin/Slots.jsx
frontend/src/pages/admin/Overview.jsx
frontend/src/pages/staff/Customers.jsx
frontend/src/pages/staff/Orders.jsx
frontend/src/pages/staff/OrderDetail.jsx
frontend/src/pages/delivery/Tasks.jsx
frontend/src/pages/customer/NewOrder.jsx
frontend/src/pages/customer/MyOrders.jsx
frontend/src/pages/customer/OrderTracking.jsx
frontend/src/pages/customer/Profile.jsx
frontend/src/pages/Feedback.jsx       # customer submit; staff/admin list
frontend/tests/app.test.jsx
```

## Data
- users: id INTEGER PK, name TEXT, email TEXT UNIQUE, phone TEXT, password_hash TEXT, role TEXT (admin|staff|delivery_partner|customer), is_active BOOLEAN, created_at TEXT
- customers: id INTEGER PK, user_id INTEGER FK users UNIQUE NULL, name TEXT, email TEXT, phone TEXT, address TEXT, created_at TEXT
- services: id INTEGER PK, name TEXT, unit TEXT (kg|item), price NUMERIC(10,2), is_active BOOLEAN
- time_slots: id INTEGER PK, label TEXT, start_time TEXT (HH:MM), end_time TEXT, is_active BOOLEAN
- orders: id INTEGER PK, customer_id FK, status TEXT, total NUMERIC(10,2), payment_state TEXT (unpaid|partial|paid), pickup_date TEXT, pickup_slot_id FK, delivery_date TEXT, delivery_slot_id FK, created_by FK users, created_at TEXT
- order_items: id INTEGER PK, order_id FK, service_id FK, service_name TEXT, unit_price NUMERIC(10,2), quantity NUMERIC(10,2), line_total NUMERIC(10,2)
- order_status_history: id INTEGER PK, order_id FK, status TEXT, changed_by FK users, note TEXT, changed_at TEXT
- delivery_tasks: id INTEGER PK, order_id FK, task_type TEXT (pickup|delivery), partner_id FK users NULL, status TEXT (pending|assigned|done), updated_at TEXT
- payments: id INTEGER PK, order_id FK, amount NUMERIC(10,2), method TEXT (cash|card|upi), paid_at TEXT, reference TEXT, recorded_by FK users
- feedback: id INTEGER PK, order_id FK UNIQUE, customer_id FK, rating INTEGER (1-5), comment TEXT, created_at TEXT

## API
All under `/api`, JSON, Bearer JWT except register/login.
- POST /auth/register  body {name,email,phone,address,password} -> 201 {id,name,email,role}
- POST /auth/login  body {email,password} -> 200 {access_token,token_type,user:{id,name,email,role}}
- GET /auth/me -> 200 {id,name,email,role}
- GET /users?role= (admin) -> [{id,name,email,phone,role,is_active}]
- POST /users (admin) body {name,email,phone,password,role} -> 201 user
- PATCH /users/{id} (admin) body {is_active?,name?,phone?} -> 200 user
- GET /customers?q= (staff,admin) -> [{id,name,email,phone,address}]
- POST /customers (staff,admin) body {name,email,phone,address} -> 201 customer
- GET /customers/{id} / PATCH /customers/{id} (staff,admin) -> 200 customer
- GET /customers/me / PATCH /customers/me (customer) body {name?,phone?,address?} -> 200 customer
- GET /services?active_only= -> [{id,name,unit,price,is_active}]
- POST /services (admin) body {name,unit,price} -> 201; PATCH /services/{id} (admin) body {name?,unit?,price?,is_active?} -> 200
- GET /slots?active_only= -> [{id,label,start_time,end_time,is_active}]
- POST /slots (admin) body {label,start_time,end_time} -> 201; PATCH /slots/{id} (admin) body {label?,start_time?,end_time?,is_active?} -> 200
- POST /orders (customer,staff,admin) body {customer_id?,items:[{service_id,quantity}],pickup_date,pickup_slot_id,delivery_date,delivery_slot_id} -> 201 order
- GET /orders?status= -> [order]  (customer: own only; partner: 403)
- GET /orders/{id} -> 200 {id,customer_id,customer_name,status,total,payment_state,paid_amount,pickup_date,pickup_slot_id,delivery_date,delivery_slot_id,created_at,items:[{service_name,unit_price,quantity,line_total}],history:[{status,changed_by_name,note,changed_at}],tasks:[task],payments:[payment]}
- PATCH /orders/{id}/schedule (staff,admin) body {pickup_date,pickup_slot_id,delivery_date,delivery_slot_id} -> 200 order
- POST /orders/{id}/cancel (customer own,staff,admin) -> 200 order
- POST /orders/{id}/status (staff,admin) body {status,note?} -> 200 order
- POST /orders/{id}/payments (staff,admin) body {amount,method,reference?} -> 201 payment
- GET /orders/{id}/payments -> [{id,amount,method,paid_at,reference}]
- GET /tasks?mine= (staff,admin all; partner own) -> [{id,order_id,task_type,status,partner_id,partner_name,customer_name,phone,address,slot_label,date}]
- POST /tasks/{id}/assign (staff,admin) body {partner_id} -> 200 task
- PATCH /tasks/{id} (partner assigned) body {status: done} -> 200 task
- POST /feedback (customer) body {order_id,rating,comment?} -> 201 {id,order_id,rating,comment,created_at}
- GET /feedback (staff,admin) -> [{id,order_id,customer_name,rating,comment,created_at}]
- GET /reports/overview (admin) -> {orders_by_status:{...},total_revenue,unpaid_orders,average_rating}

Status values: placed, picked_up, processing, ready, out_for_delivery, delivered, cancelled.

## Conventions
- JSON snake_case; dates ISO 8601 (YYYY-MM-DD, timestamps UTC); money as decimal numbers with 2 places.
- Errors: `{detail: string}` with 400/401/403/404/409/422.
- Role values lowercase: admin, staff, delivery_partner, customer.
- Backend code root `code/backend`, frontend `code/frontend`.
- A delivery partner completing the pickup task sets order to picked_up; completing the delivery task sets delivered.
