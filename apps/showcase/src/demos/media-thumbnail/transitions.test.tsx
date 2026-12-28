import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Collection from './collection'
import States from './states'

it('goes from items not known to loaded, failed and none', async () => {
  const user = userEvent.setup()
  render(<Collection />)
  expect(screen.getByRole('status')).toHaveTextContent('Loading')
  await user.click(screen.getByRole('radio', { name: 'Loaded' }))
  expect(screen.getByRole('link', { name: 'Play video: Setting up the reader, 26 seconds' })).toBeInTheDocument()
  await user.click(screen.getByRole('radio', { name: 'Failed' }))
  expect(screen.getByRole('status')).toHaveTextContent('Could not load the clips.')
  await user.click(screen.getByRole('button', { name: 'Retry' }))
  expect(screen.getByRole('status')).toHaveTextContent('Loading')
  await user.click(screen.getByRole('radio', { name: 'None' }))
  expect(screen.getByRole('heading', { name: 'No clips yet' })).toBeInTheDocument()
})

it('moves focus to the box when Retry leaves', async () => {
  const user = userEvent.setup()
  render(<States />)
  await user.click(screen.getByRole('button', { name: 'Retry' }))
  expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull()
  expect(screen.getByRole('group', { name: 'Opening the till, Still being made' })).toHaveFocus()
})
