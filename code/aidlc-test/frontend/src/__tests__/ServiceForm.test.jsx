import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import ServiceForm from '../components/ServiceForm'

test('rejects a negative price', async () => {
  const onSubmit = vi.fn()
  render(<ServiceForm onSubmit={onSubmit} onCancel={() => {}} />)
  await userEvent.type(screen.getByLabelText('Name'), 'Wash')
  await userEvent.type(screen.getByLabelText('Price'), '-5')
  await userEvent.click(screen.getByRole('button', { name: 'Save' }))
  expect(screen.getByRole('alert')).toHaveTextContent('Price must be 0 or more')
  expect(onSubmit).not.toHaveBeenCalled()
})

test('submits valid data with a 2-decimal price', async () => {
  const onSubmit = vi.fn().mockResolvedValue()
  render(<ServiceForm onSubmit={onSubmit} onCancel={() => {}} />)
  await userEvent.type(screen.getByLabelText('Name'), 'Wash')
  await userEvent.type(screen.getByLabelText('Price'), '0')
  await userEvent.click(screen.getByRole('button', { name: 'Save' }))
  expect(onSubmit).toHaveBeenCalledWith({ name: 'Wash', description: '', price: '0.00' })
})
