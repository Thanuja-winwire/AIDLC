import { createElement as h } from 'react'
import { act, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App.jsx'
import Layout from '../components/Layout.jsx'
import { AuthProvider, useAuth } from '../auth/AuthContext.jsx'

function LocationProbe() {
  const location = useLocation()
  return h('p', { 'data-testid': 'location' }, location.pathname)
}

describe('Layout', () => {
  beforeEach(() => localStorage.clear())

  it('renders the header and its routed children', () => {
    const child = h('p', null, 'child content')
    const routes = h(
      Routes,
      null,
      h(
        Route,
        { element: h(Layout) },
        h(Route, { path: '/orders', element: child }),
      ),
    )
    render(
      h(
        MemoryRouter,
        { initialEntries: ['/orders'] },
        h(AuthProvider, null, routes),
      ),
    )
    expect(screen.getByText('Laundry Service')).toBeInTheDocument()
    expect(screen.getByText('child content')).toBeInTheDocument()
  })
})

describe('App', () => {
  beforeEach(() => {
    localStorage.clear()
    global.fetch = vi.fn(() =>
      Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve([]) }),
    )
  })

  it('redirects unknown routes for a signed-out visitor to the login page', async () => {
    render(
      h(
        MemoryRouter,
        { initialEntries: ['/somewhere-else'] },
        h(AuthProvider, null, h(App), h(LocationProbe)),
      ),
    )
    expect(await screen.findByTestId('location')).toHaveTextContent('/login')
  })
})

describe('AuthContext', () => {
  beforeEach(() => localStorage.clear())

  it('signs in and out', () => {
    let auth
    function Probe() {
      auth = useAuth()
      return h('p', null, auth.isAuthenticated ? 'in' : 'out')
    }
    render(h(AuthProvider, null, h(Probe)))
    expect(screen.getByText('out')).toBeInTheDocument()
    act(() => auth.signIn('tok'))
    expect(screen.getByText('in')).toBeInTheDocument()
    act(() => auth.signOut())
    expect(screen.getByText('out')).toBeInTheDocument()
  })
})
