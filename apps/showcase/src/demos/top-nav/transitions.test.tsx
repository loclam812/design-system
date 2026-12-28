import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Destinations from './destinations'
import Today from './today'

const row = () => screen.getByRole('navigation', { name: 'Main' })
const destination = (name: RegExp | string) => within(row()).getByRole('link', { name })

it('keeps the old mark while a page opens, shows progress after 150ms, then marks it and focuses its heading', async () => {
  const user = userEvent.setup()
  render(<Today />)
  await user.click(destination('Patients, 4 to review'))
  expect(destination('Today')).toHaveAttribute('aria-current', 'page')
  expect(screen.queryByText('Loading page')).toBeNull()
  expect(await screen.findByText('Loading page')).toBeInTheDocument()
  expect(destination('Today')).toHaveAttribute('aria-current', 'page')
  await waitFor(() => expect(screen.getByRole('heading', { name: 'Patients' })).toHaveFocus())
  expect(destination(/Patients/)).toHaveAttribute('aria-current', 'page')
  expect(screen.queryByText('Loading page')).toBeNull()
})

it('opens the destination chosen last, shows a StatePage when it fails, and marks nothing outside the destinations', async () => {
  const user = userEvent.setup()
  render(<Today />)
  await user.click(destination(/Patients/))
  await user.click(destination('Team'))
  await waitFor(() => expect(screen.getByRole('heading', { name: 'We couldn’t load this page' })).toHaveFocus())
  expect(destination('Team')).toHaveAttribute('aria-current', 'page')
  await user.click(screen.getByRole('button', { name: 'Try again' }))
  await waitFor(() => expect(screen.getByRole('heading', { name: 'Team' })).toHaveFocus())
  await user.click(screen.getByRole('button', { name: 'AH, Dr. Anna Hahn' }))
  await user.click(await screen.findByRole('menuitem', { name: 'Profile' }))
  await waitFor(() => expect(screen.getByRole('heading', { name: 'Profile' })).toHaveFocus())
  expect(within(row()).getAllByRole('link').filter((link) => link.hasAttribute('aria-current'))).toEqual([])
})

it('changes the language from the user menu where the switch has no room', async () => {
  const user = userEvent.setup()
  render(<Today />)
  await user.click(screen.getByRole('button', { name: 'AH, Dr. Anna Hahn' }))
  await user.click(await screen.findByRole('menuitem', { name: 'Language' }))
  await user.click(await screen.findByRole('radio', { name: 'Deutsch' }))
  await user.keyboard('{Escape}')
  expect(screen.getByRole('link', { name: 'Heute' })).toHaveAttribute('aria-current', 'page')
  await waitFor(() => expect(screen.getByRole('button', { name: 'AH, Dr. Anna Hahn' })).toHaveFocus())
  expect(screen.getByRole('link', { name: 'Zum Inhalt springen' })).toBeInTheDocument()
})

it('goes from loading to the list, to a failed list with no nav or menu button, and back with Retry', async () => {
  const user = userEvent.setup()
  render(<Destinations />)
  expect(screen.getByRole('status')).toHaveTextContent('Loading')
  expect(screen.queryByRole('navigation')).toBeNull()
  await user.click(screen.getByRole('radio', { name: 'Loaded' }))
  expect(destination('Today')).toBeInTheDocument()
  await user.click(screen.getByRole('radio', { name: 'Failed' }))
  expect(screen.queryByRole('navigation')).toBeNull()
  expect(screen.queryByRole('button', { name: 'Open navigation' })).toBeNull()
  expect(screen.getByRole('alert')).toHaveTextContent('Sections could not load.')
  await user.click(screen.getByRole('button', { name: 'Retry' }))
  expect(screen.getByRole('status')).toHaveTextContent('Loading')
  expect(screen.getByRole('heading', { name: 'Today' })).toHaveFocus()
})
