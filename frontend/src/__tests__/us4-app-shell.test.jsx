import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useParams } from 'react-router-dom'
import FeedbackForm from '../components/FeedbackForm'
import Layout from '../components/Layout'
import { AuthProvider, useAuth } from '../auth/AuthContext'

beforeEach(() => localStorage.clear())

function renderWithProviders(ui, route = '/') {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <AuthProvider>{ui}</AuthProvider>
    </MemoryRouter>,
  )
}

describe('US-4 app shell: Layout', () => {
  it('renders the title and children', () => {
    renderWithProviders(
      <Layout title="Hello">
        <p>body</p>
      </Layout>,
    )
    expect(screen.getByRole('heading', { name: 'Hello' })).toBeInTheDocument()
    expect(screen.getByText('body')).toBeInTheDocument()
  })

  it('renders without a title', () => {
    renderWithProviders(<Layout>content</Layout>)
    expect(screen.queryByRole('heading')).toBeNull()
    expect(screen.getByText('content')).toBeInTheDocument()
  })
})

describe('US-4 app shell: AuthProvider', () => {
  it('login stores the token and logout clears it', () => {
    let auth
    function Probe() {
      auth = useAuth()
      return <span>{auth.token ?? 'none'}</span>
    }
    renderWithProviders(<Probe />)
    expect(screen.getByText('none')).toBeInTheDocument()
    act(() => {
      auth.login('abc')
    })
    expect(screen.getByText('abc')).toBeInTheDocument()
    expect(localStorage.getItem('token')).toBe('abc')
    act(() => auth.logout())
    expect(localStorage.getItem('token')).toBeNull()
  })
})

describe('US-4 app shell: feedback route', () => {
  it('renders the feedback form for /orders/:id/feedback', () => {
    function Route7() {
      const { id } = useParams()
      return (
        <Layout title={`Feedback for order #${id}`}>
          <FeedbackForm orderId={id} />
        </Layout>
      )
    }
    renderWithProviders(
      <Routes>
        <Route path="/orders/:id/feedback" element={<Route7 />} />
      </Routes>,
      '/orders/7/feedback',
    )
    expect(screen.getByRole('heading', { name: 'Feedback for order #7' })).toBeInTheDocument()
  })
})
