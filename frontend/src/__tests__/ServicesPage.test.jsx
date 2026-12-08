import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import ServicesPage from '../pages/ServicesPage'

const ok = (data) => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(data) })
const svc = { id: 1, name: 'Wash', description: 'Basic', price: '12.50', active: true }

afterEach(() => vi.restoreAllMocks())

test('shows loading then empty state', async () => {
  vi.stubGlobal('fetch', vi.fn(() => ok([])))
  render(<ServicesPage />)
  expect(screen.getByRole('status')).toBeInTheDocument()
  expect(await screen.findByText('No services yet')).toBeInTheDocument()
})

test('shows error state', async () => {
  vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({ ok: false, status: 500, json: () => Promise.resolve({ detail: 'boom' }) })))
  render(<ServicesPage />)
  expect(await screen.findByText('boom')).toBeInTheDocument()
})

test('creates a service', async () => {
  const fetchMock = vi.fn()
    .mockImplementationOnce(() => ok([]))
    .mockImplementationOnce(() => ok(svc))
    .mockImplementation(() => ok([svc]))
  vi.stubGlobal('fetch', fetchMock)
  render(<ServicesPage />)
  await userEvent.click(await screen.findByRole('button', { name: '+ New service' }))
  await userEvent.type(screen.getByLabelText('Name'), 'Wash')
  await userEvent.type(screen.getByLabelText('Price'), '12.5')
  await userEvent.click(screen.getByRole('button', { name: 'Save' }))
  expect(await screen.findByText('$12.50')).toBeInTheDocument()
  expect(fetchMock.mock.calls[1][1].method).toBe('POST')
})

test('edits a service', async () => {
  const fetchMock = vi.fn()
    .mockImplementationOnce(() => ok([svc]))
    .mockImplementationOnce(() => ok({ ...svc, price: '15.00' }))
    .mockImplementation(() => ok([{ ...svc, price: '15.00' }]))
  vi.stubGlobal('fetch', fetchMock)
  render(<ServicesPage />)
  await userEvent.click(await screen.findByRole('button', { name: 'Edit' }))
  const price = screen.getByLabelText('Price')
  await userEvent.clear(price)
  await userEvent.type(price, '15')
  await userEvent.click(screen.getByRole('button', { name: 'Save' }))
  expect(await screen.findByText('$15.00')).toBeInTheDocument()
  expect(fetchMock.mock.calls[1][1].method).toBe('PUT')
})

test('deactivates a service', async () => {
  const fetchMock = vi.fn()
    .mockImplementationOnce(() => ok([svc]))
    .mockImplementationOnce(() => ok({ ...svc, active: false }))
    .mockImplementation(() => ok([{ ...svc, active: false }]))
  vi.stubGlobal('fetch', fetchMock)
  render(<ServicesPage />)
  await userEvent.click(await screen.findByRole('button', { name: 'Deactivate' }))
  await waitFor(() => expect(screen.getByText('Inactive')).toBeInTheDocument())
  expect(fetchMock.mock.calls[1][1].method).toBe('DELETE')
})
