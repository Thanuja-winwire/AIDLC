import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import FeedbackForm from '../components/FeedbackForm'

function mockFetch(status, json) {
  global.fetch = vi.fn().mockResolvedValue({ ok: status < 400, status, json: async () => json })
}

afterEach(() => vi.restoreAllMocks())

describe('FeedbackForm', () => {
  it('disables submit until a rating is chosen', () => {
    render(<FeedbackForm orderId={7} />)
    expect(screen.getByRole('button', { name: /submit feedback/i })).toBeDisabled()
  })

  it('submits rating and comment then shows thanks', async () => {
    mockFetch(201, { id: 1, order_id: 7, rating: 4 })
    const user = userEvent.setup()
    render(<FeedbackForm orderId={7} />)
    await user.click(screen.getByRole('radio', { name: '4 stars' }))
    await user.type(screen.getByLabelText(/comment/i), 'Tasty')
    await user.click(screen.getByRole('button', { name: /submit feedback/i }))
    expect(await screen.findByText(/thanks, feedback received/i)).toBeInTheDocument()
    const [url, opts] = global.fetch.mock.calls[0]
    expect(url).toBe('/api/orders/7/feedback')
    expect(JSON.parse(opts.body)).toEqual({ rating: 4, comment: 'Tasty' })
  })

  it('omits an empty comment', async () => {
    mockFetch(201, {})
    const user = userEvent.setup()
    render(<FeedbackForm orderId={7} />)
    await user.click(screen.getByRole('radio', { name: '5 stars' }))
    await user.click(screen.getByRole('button', { name: /submit feedback/i }))
    await screen.findByText(/thanks/i)
    expect(JSON.parse(global.fetch.mock.calls[0][1].body)).toEqual({ rating: 5 })
  })

  it('shows the server message on 409', async () => {
    mockFetch(409, { detail: 'Feedback has already been submitted for this order' })
    const user = userEvent.setup()
    render(<FeedbackForm orderId={7} />)
    await user.click(screen.getByRole('radio', { name: '2 stars' }))
    await user.click(screen.getByRole('button', { name: /submit feedback/i }))
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(/already been submitted/i))
    expect(screen.getByRole('button', { name: /submit feedback/i })).toBeEnabled()
  })

  it('shows a generic error on unexpected failures', async () => {
    mockFetch(500, null)
    const user = userEvent.setup()
    render(<FeedbackForm orderId={7} />)
    await user.click(screen.getByRole('radio', { name: '1 star' }))
    await user.click(screen.getByRole('button', { name: /submit feedback/i }))
    expect(await screen.findByRole('alert')).toHaveTextContent(/something went wrong/i)
  })
})
