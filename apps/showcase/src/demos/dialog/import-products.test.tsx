import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import ImportProducts from './import-products'

afterEach(() => vi.useRealTimers())

it('checks the rows in a second step and stays open while the import runs', () => {
  vi.useFakeTimers()
  render(<ImportProducts />)
  fireEvent.click(screen.getByRole('button', { name: 'Import products' }))
  expect(screen.queryByRole('table')).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Next' }))
  expect(screen.getByRole('table', { name: 'New products' })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Import' }))
  expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled()
  fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' })
  expect(screen.getByRole('dialog', { name: 'Import products' })).toBeInTheDocument()
  act(() => vi.advanceTimersByTime(1500))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

async function openDemo() {
  const user = userEvent.setup()
  render(<ImportProducts />)
  await user.click(screen.getByRole('button', { name: 'Import products' }))
  return user
}

const supplier = () => screen.getByRole('combobox', { name: /Supplier/ })

async function choosePraxis(user: ReturnType<typeof userEvent.setup>) {
  act(() => supplier().focus())
  await user.keyboard('p')
}

it('keeps the choices over Back and starts from the defaults when opened again', async () => {
  const user = await openDemo()
  await choosePraxis(user)
  await user.click(screen.getByRole('button', { name: 'Next' }))
  await user.click(screen.getByRole('button', { name: 'Back' }))
  expect(supplier()).toHaveTextContent('Praxisbedarf Berlin')
  await user.click(screen.getByRole('button', { name: 'Cancel' }))
  await user.click(screen.getByRole('button', { name: 'Discard' }))
  await user.click(screen.getByRole('button', { name: 'Import products' }))
  expect(supplier()).toHaveTextContent('Nordwind Medical')
})

it('asks before it closes with a changed choice', async () => {
  const user = await openDemo()
  await choosePraxis(user)
  await user.keyboard('{Escape}')
  const question = screen.getByRole('alertdialog', { name: 'Discard changes?' })
  await user.click(within(question).getByRole('button', { name: 'Keep editing' }))
  expect(supplier()).toHaveTextContent('Praxisbedarf Berlin')
})

it('moves the focus to each step and ignores the second press of a double press on Next', async () => {
  const user = await openDemo()
  await user.dblClick(screen.getByRole('button', { name: 'Next' }))
  expect(screen.getByRole('button', { name: 'Cancel' })).toBeEnabled()
  expect(screen.getByRole('group', { name: 'Rows to check' })).toHaveFocus()
  await user.click(screen.getByRole('button', { name: 'Back' }))
  expect(supplier()).toHaveFocus()
})

it('shows the top of the new step, also in a low window where the whole panel scrolls', async () => {
  const user = await openDemo()
  const panel = screen.getByRole('dialog')
  panel.scrollTop = 120
  await user.click(screen.getByRole('button', { name: 'Next' }))
  expect(panel.scrollTop).toBe(0)
})
