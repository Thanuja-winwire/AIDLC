import { act, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App.jsx'
import Layout from '../components/Layout.jsx'
import { AuthProvider, useAuth } from '../auth/AuthContext.jsx'

describe('Layout', () => {
  it('renders the header and its children', () => {
    render(
      <Layout>
        <p>child content</p>
      </Layout>,
    )
    expect(screen.getByText('Laundry Service')).toBeInTheDocument()
    expect(screen.getByText('child content')).toBeInTheDocument()
  })
})

describe('App', () => {
  beforeEach(() => {
    global.fetch = vi.fn(() =>
      Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve([]) }),
    )
  })

  it('redirects unknown routes to the new order page inside the layout', async () => {
    render(
      <MemoryRouter initialEntries={['/somewhere-else']}>
        <App />
      </MemoryRouter>,
    )
    expect(screen.getByText('Laundry Service')).toBeInTheDocument()
    expect(await screen.findByText(/no services available yet/i)).toBeInTheDocument()
  })
})

describe('AuthContext', () => {
  beforeEach(() => localStorage.clear())

  it('signs in and out', () => {
    let auth
    function Probe() {
      auth = useAuth()
      return <p>{auth.isAuthenticated ? 'in' : 'out'}</p>
    }
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    )
    expect(screen.getByText('out')).toBeInTheDocument()
    act(() => auth.signIn('tok'))
    expect(screen.getByText('in')).toBeInTheDocument()
    act(() => auth.signOut())
    expect(screen.getByText('out')).toBeInTheDocument()
  })
})
