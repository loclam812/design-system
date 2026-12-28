import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Data from './data'

it('goes from loading to failed, back with Retry, and to a partial answer', async () => {
  const user = userEvent.setup()
  render(<Data />)
  expect(screen.getByRole('status')).toHaveTextContent('Loading')
  expect(screen.queryByRole('meter')).toBeNull()
  await user.click(screen.getByRole('radio', { name: 'Loaded' }))
  expect(screen.getAllByRole('meter')).toHaveLength(2)
  await user.click(screen.getByRole('radio', { name: 'Failed' }))
  expect(screen.getByRole('status')).toHaveTextContent('Could not load the bookings.')
  await user.click(screen.getByRole('button', { name: 'Retry' }))
  expect(screen.getByRole('status')).toHaveTextContent('Loading')
  const title = screen.getByRole('heading', { name: 'Bookings by time of day' })
  expect(title).toHaveFocus()
  await user.click(screen.getByRole('radio', { name: 'Partial' }))
  expect(screen.getByRole('meter', { name: 'Morning' })).toBeInTheDocument()
  expect(screen.getByText('Could not load')).toBeInTheDocument()
  expect(screen.getAllByRole('button', { name: 'Retry' })).toHaveLength(1)
  await user.click(screen.getByRole('button', { name: 'Retry' }))
  expect(title).toHaveFocus()
})
