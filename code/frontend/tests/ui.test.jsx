import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Badge, EmptyState, ErrorState, Spinner, fmtMoney } from '../src/components/ui.jsx'
import { buildQuery } from '../src/api/client.js'

describe('ui primitives', () => {
  it('renders an empty state with title and message', () => {
    render(<EmptyState title="No customers yet" message="Add one" />)
    expect(screen.getByText('No customers yet')).toBeTruthy()
    expect(screen.getByText('Add one')).toBeTruthy()
  })

  it('renders an error state', () => {
    render(<ErrorState error={{ message: 'Boom' }} />)
    expect(screen.getByRole('alert').textContent).toContain('Boom')
  })

  it('renders spinner and badge', () => {
    render(<><Spinner /><Badge color="green">won</Badge></>)
    expect(screen.getByRole('status')).toBeTruthy()
    expect(screen.getByText('won')).toBeTruthy()
  })

  it('formats money', () => {
    expect(fmtMoney(1500)).toContain('1,500')
  })
})

describe('api client helpers', () => {
  it('builds query strings skipping empty values', () => {
    expect(buildQuery({ q: 'a', status: '', page: 2 })).toBe('?q=a&page=2')
    expect(buildQuery({})).toBe('')
  })
})
