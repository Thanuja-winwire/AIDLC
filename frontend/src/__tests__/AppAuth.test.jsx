import { render, screen, act } from '@testing-library/react'
import { vi } from 'vitest'
import App from '../App'
import { AuthProvider, useAuth } from '../auth/AuthContext'

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
})

test('App redirects to the admin services page and renders it', async () => {
  vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve([]) })))
  window.history.pushState({}, '', '/anything')
  render(<App />)
  expect(await screen.findByText('Services & pricing')).toBeInTheDocument()
  expect(window.location.pathname).toBe('/admin/services')
})

test('AuthProvider stores the session and exposes the role', () => {
  localStorage.setItem('role', 'staff')
  let ctx
  function Probe() {
    ctx = useAuth()
    return <span>{ctx.role}</span>
  }
  render(
    <AuthProvider>
      <Probe />
    </AuthProvider>,
  )
  expect(screen.getByText('staff')).toBeInTheDocument()
  act(() => ctx.setSession('tok', 'admin'))
  expect(screen.getByText('admin')).toBeInTheDocument()
  expect(localStorage.getItem('token')).toBe('tok')
  expect(localStorage.getItem('role')).toBe('admin')
})
