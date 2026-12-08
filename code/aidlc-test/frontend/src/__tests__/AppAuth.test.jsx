import { render, screen, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { vi } from 'vitest'
import App from '../App'
import { AuthProvider, useAuth } from '../auth/AuthContext'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  localStorage.clear()
})

test('App redirects to the admin services page and renders it', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve([]) })),
  )
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={qc}>
      <AuthProvider>
        <MemoryRouter initialEntries={['/admin/services']}>
          <App />
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>,
  )
  expect(await screen.findByText('Services & pricing')).toBeInTheDocument()
})

test('AuthProvider stores the session and exposes the role', () => {
  let ctx
  function Probe() {
    ctx = useAuth()
    return <span data-testid="role">{String(ctx.role)}</span>
  }
  render(
    <AuthProvider>
      <Probe />
    </AuthProvider>,
  )
  act(() => ctx.setSession('tok', 'admin'))
  expect(screen.getByTestId('role')).toHaveTextContent('admin')
  const stored = Object.values({ ...localStorage })
  expect(stored).toContain('tok')
})
