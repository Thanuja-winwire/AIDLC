# Laundry Management

## Create orders (US-7)

`POST /api/orders` (staff/admin only) creates a priced order with status `placed`.

Body: `customer_id`, `items[{service_id, quantity}]`, optional `pickup_date`, `pickup_slot_id`,
`delivery_date`, `delivery_slot_id`. Returns 201 with the order, items and first history row.
Returns 400 for a missing customer, no items, or an unknown/inactive service. Unit prices are
stored on each item at creation time.

## Run

Backend (port 8000):

    cd backend
    pip install -r requirements.txt
    uvicorn app.main:app --port 8000

Frontend (port 5173, proxies `/api` to 8000):

    cd frontend
    npm install
    npm run dev

## Test

    cd backend && pytest
    cd frontend && npm test

Backend tests use a staff token fixture in `tests/conftest.py`; real login comes from US-1 and US-14.
