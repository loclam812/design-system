import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Actions from './actions.js'

it('returns focus to the menu button when the confirm dialog it opened closes', async () => {
  const user = userEvent.setup()
  render(<Actions />)
  const trigger = screen.getByRole('button', { name: 'Appointment actions' })
  trigger.focus()
  await user.keyboard('{Enter}')
  screen.getByRole('menuitem', { name: 'Cancel appointment' }).focus()
  await user.keyboard('{Enter}')
  await screen.findByRole('alertdialog', { name: 'Cancel appointment?' })
  await user.keyboard('{Escape}')
  await waitFor(() => expect(trigger).toHaveFocus())
})
