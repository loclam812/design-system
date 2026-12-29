import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import DocumentDetails from './document-details'

async function openAndEdit() {
  const user = userEvent.setup()
  render(<DocumentDetails />)
  const trigger = screen.getByRole('button', { name: 'Open document' })
  await user.click(trigger)
  await user.clear(screen.getByRole('textbox', { name: /Title/ }))
  return { user, trigger }
}

it('asks before closing with unsaved changes; Discard closes and returns focus', async () => {
  const { user, trigger } = await openAndEdit()
  await user.keyboard('{Escape}')
  expect(screen.getByRole('alertdialog', { name: 'Save changes?' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Discard' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  await waitFor(() => expect(trigger).toHaveFocus())
})

it('keeps the sheet open with the error when Save changes meets an empty title', async () => {
  const { user } = await openAndEdit()
  await user.click(screen.getByRole('button', { name: 'Cancel' }))
  await user.click(screen.getByRole('button', { name: 'Save changes' }))
  await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
  expect(screen.getByRole('textbox', { name: /Title/ })).toHaveAccessibleDescription(/Enter a title/)
})

it('closes without a question when nothing changed', async () => {
  const user = userEvent.setup()
  render(<DocumentDetails />)
  await user.click(screen.getByRole('button', { name: 'Open document' }))
  await user.keyboard('{Escape}')
  expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
})
