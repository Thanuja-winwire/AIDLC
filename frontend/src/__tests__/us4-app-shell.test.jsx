import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import App from '../App'
import Layout from '../components/Layout'
import { AuthProvider, useAuth } from '../auth/AuthContext'

beforeEach(() => localStorage.clear())

describe('US-4 app shell: Layout', () => {
  it('renders the title and children', () => {
    render(
      <Layout title="Hello">
        <p>body</p>
      </Layout>,
    )
    expect(screen.getByRole('heading', { name: 'Hello' })).toBeInTheDocument()
    expect(screen.getByText('body')).toBeInTheDocument()
  })

  it('renders without a title', () => {
    render(<Layout>content</Layout>)
    expect(screen.queryByRole('heading')).toBeNull()
  })
})

describe('US-4 app shell: AuthProvider', () => {
  it('login stores the token and logout clears it', () => {
    let auth
    function Probe() {
      auth = useAuth()
      return <span>{auth.token ?? 'none'}</span>
    }
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    )
    expect(screen.getByText('none')).toBeInTheDocument()
    act(() => auth.login('abc'))
    expect(screen.getByText('abc')).toBeInTheDocument()
    expect(localStorage.getItem('token')).toBe('abc')
    act(() => auth.logout())
    expect(localStorage.getItem('token')).toBeNull()
  })
})

describe('US-4 app shell: App', () => {
  it('routes /orders/:id/feedback to the feedback form', () => {
    window.history.pushState({}, '', '/orders/7/feedback')
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Feedback for order #7' })).toBeInTheDocument()
  })
})
