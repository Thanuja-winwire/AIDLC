import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import NewOrderPage from '../pages/NewOrderPage.jsx'

const SERVICES = [
  { id: 1, name: 'Shirt wash', unit_type: 'item', price: '2.50' },
  { id: 2, name: 'Wash & fold', unit_type: 'kg', price: '3.20' },
]

const iso = (days) => {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

function mockFetch(orderResponse) {
  global.fetch = vi.fn((url, opts = {}) => {
    if (String(url).startsWith('/api/services')) {
      return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(SERVICES) })
    }
    return Promise.resolve(orderResponse(opts))
  })
}

function renderPage() {
  render(
    <MemoryRouter initialEntries={['/orders/new']}>
      <Routes>
        <Route path="/orders/new" element={<NewOrderPage />} />
        <Route path="/orders/:id" element={<p>Order detail</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

async function fillValidForm(user) {
  await user.click(await screen.findByLabelText(/shirt wash/i))
  await user.clear(screen.getByLabelText('Quantity for Shirt wash'))
  await user.type(screen.getByLabelText('Quantity for Shirt wash'), '4')
  await user.type(screen.getByLabelText('Pickup date'), iso(1))
  await user.type(screen.getByLabelText('Delivery date'), iso(3))
}

describe('NewOrderPage', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => vi.restoreAllMocks())

  it('shows an empty state when there are no services', async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve([]) }),
    )
    renderPage()
    expect(await screen.findByText(/no services available yet/i)).toBeInTheDocument()
  })

  it('updates the total preview as services are chosen', async () => {
    mockFetch(() => ({ ok: true, status: 201, json: () => Promise.resolve({ id: 1 }) }))
    const user = userEvent.setup()
    renderPage()
    await user.click(await screen.findByLabelText(/shirt wash/i))
    await user.clear(screen.getByLabelText('Quantity for Shirt wash'))
    await user.type(screen.getByLabelText('Quantity for Shirt wash'), '4')
    expect(screen.getByTestId('order-total')).toHaveTextContent('$10.00')
  })

  it('validates before submitting', async () => {
    mockFetch(() => ({ ok: true, status: 201, json: () => Promise.resolve({ id: 1 }) }))
    const user = userEvent.setup()
    renderPage()
    await screen.findByLabelText(/shirt wash/i)
    await user.click(screen.getByRole('button', { name: /place order/i }))
    expect(await screen.findByRole('alert')).toHaveTextContent(/at least one service/i)
    expect(global.fetch).toHaveBeenCalledTimes(1) // only the services call
  })

  it('submits the order and redirects to it', async () => {
    mockFetch(() => ({ ok: true, status: 201, json: () => Promise.resolve({ id: 7 }) }))
    const user = userEvent.setup()
    renderPage()
    await fillValidForm(user)
    await user.click(screen.getByRole('button', { name: /place order/i }))
    expect(await screen.findByText('Order detail')).toBeInTheDocument()
    const post = global.fetch.mock.calls.find(([, o]) => o?.method === 'POST')
    expect(JSON.parse(post[1].body)).toMatchObject({
      items: [{ service_id: 1, quantity: '4' }],
      pickup_window: 'Morning',
      delivery_window: 'Evening',
    })
  })

  it('shows the server error when the order is rejected', async () => {
    mockFetch(() => ({
      ok: false,
      status: 400,
      json: () => Promise.resolve({ detail: 'Delivery slot must be after the pickup slot' }),
    }))
    const user = userEvent.setup()
    renderPage()
    await fillValidForm(user)
    await user.click(screen.getByRole('button', { name: /place order/i }))
    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(/after the pickup slot/i),
    )
  })
})
