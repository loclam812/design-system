import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Toaster, toast } from 'baseplate-ui'
import { afterEach, describe, expect, it } from 'vitest'
import { violations } from '../test/source-guards'
import { findLayout, layouts } from './index'

describe('layouts', () => {
  // Toasts are kept outside React, so one case's toast would show in the next case's Toaster.
  afterEach(() => toast.dismiss())

  it('lists nine layouts in order', () => {
    expect(layouts.map((l) => l.slug)).toEqual(['dashboard', 'list', 'detail', 'split', 'form', 'flow', 'settings', 'state', 'auth'])
    for (const layout of layouts) {
      expect(layout.files).toHaveLength(1)
      expect(layout.rules.length).toBeGreaterThanOrEqual(3)
    }
  })

  it.each(layouts)('$slug renders one h1', ({ Screen }) => {
    render(<Screen />)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
  })

  it.each(layouts)('$slug source is built only from library pieces', ({ files }) => {
    expect(violations(files[0]!.source)).toEqual([])
  })

  it('flow returns focus to Cancel after Keep editing', async () => {
    const user = userEvent.setup()
    const { Screen } = findLayout('flow')!
    render(<Screen />)
    await user.type(screen.getByRole('textbox', { name: /Company name/ }), 'Acme')
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    await user.click(screen.getByRole('button', { name: 'Keep editing' }))
    // Radix returns focus from a timeout.
    await new Promise((resolve) => setTimeout(resolve))
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus()
  })

  it('list opens Import products in a full dialog that a scrim press leaves open', async () => {
    const user = userEvent.setup()
    const { Screen } = findLayout('list')!
    render(<Screen />)
    const action = screen.getByRole('button', { name: 'Import products' })
    await user.click(action)
    const dialog = screen.getByRole('dialog', { name: 'Import products' })
    expect(within(dialog).getByRole('table', { name: 'New products' })).toBeInTheDocument()
    await user.click(document.querySelector<HTMLElement>('[data-slot="dialog-overlay"]')!)
    expect(dialog).toBeInTheDocument()
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(action).toHaveFocus())
  })

  it.each([
    ['list', 'Search customers', 'Clear filters'],
    ['split', 'Search tickets', 'Clear filter'],
  ])('%s moves focus to the search when the button of its empty state goes away', async (slug, label, clear) => {
    const user = userEvent.setup()
    const { Screen } = findLayout(slug)!
    render(<Screen />)
    await user.type(screen.getByRole('searchbox', { name: label }), 'Zzyzx')
    await user.click(await screen.findByRole('button', { name: clear }))
    expect(screen.queryByRole('button', { name: clear })).not.toBeInTheDocument()
    expect(screen.getByRole('searchbox', { name: label })).toHaveFocus()
    expect(screen.getByRole('searchbox', { name: label })).toHaveValue('')
  })

  it('list opens an order through one link per row, named by the order', () => {
    const { Screen } = findLayout('list')!
    render(<Screen />)
    const rows = within(screen.getByRole('table', { name: 'Orders' })).getAllByRole('row').slice(1)
    const orders = rows.filter((row) => within(row).queryAllByRole('link').length > 0)
    expect(orders).toHaveLength(3)
    for (const row of orders) expect(within(row).getByRole('link')).toHaveAccessibleName(/^ORD-\d+$/)
  })

  it('form takes a supplier from the server or as typed text, and can clear it', async () => {
    const user = userEvent.setup()
    const { Screen } = findLayout('form')!
    render(<Screen />)
    const supplier = screen.getByRole('combobox', { name: 'Supplier' })
    await user.click(supplier)
    expect(screen.getByRole('group', { name: 'Recent' })).toBeInTheDocument()
    const search = screen.getByRole('combobox', { name: 'Search suppliers' })
    await user.type(search, 'web')
    expect(await screen.findByRole('option', { name: /Weber & Söhne/ }, { timeout: 3000 })).toBeInTheDocument()
    await user.clear(search)
    await user.type(search, 'Webers Garten')
    await user.click(await screen.findByRole('option', { name: 'Use "Webers Garten"' }, { timeout: 3000 }))
    expect(supplier).toHaveTextContent('Webers Garten')
    await user.click(screen.getByRole('button', { name: 'Clear Supplier' }))
    expect(supplier).not.toHaveTextContent('Webers Garten')
  })

  it('settings saves opening hours on Enter, and puts the saved times back when they cannot be saved', async () => {
    const user = userEvent.setup()
    const { Screen } = findLayout('settings')!
    render(<><Screen /><Toaster /></>)
    const opens = screen.getByRole('spinbutton', { name: /Opens at/ })
    await user.clear(opens)
    await user.type(opens, '730{Enter}')
    expect(opens).toHaveValue('07:30')
    expect(await screen.findByText('Saved')).toBeInTheDocument()
    await user.clear(opens)
    await user.type(opens, '1900{Enter}')
    expect(opens).toHaveValue('07:30')
    expect(await screen.findByText(/closing time after the opening time/)).toBeInTheDocument()
  })

  it('settings checks opening hours when focus leaves the pair, so both can move later in reading order', async () => {
    const user = userEvent.setup()
    const { Screen } = findLayout('settings')!
    render(<><Screen /><Toaster /></>)
    const opens = screen.getByRole('spinbutton', { name: /Opens at/ })
    const closes = screen.getByRole('spinbutton', { name: /Closes at/ })
    await user.clear(opens)
    await user.type(opens, '1900')
    await user.click(closes)
    expect(opens).toHaveValue('19:00')
    expect(screen.queryByText(/closing time after the opening time/)).not.toBeInTheDocument()
    await user.clear(closes)
    await user.type(closes, '2300')
    await user.tab()
    expect(await screen.findByText('Saved')).toBeInTheDocument()
    expect(opens).toHaveValue('19:00')
    expect(closes).toHaveValue('23:00')
    await user.clear(opens)
    await user.type(opens, '2330')
    await user.click(screen.getByRole('heading', { level: 1 }))
    expect(await screen.findByText(/closing time after the opening time/)).toBeInTheDocument()
    expect(opens).toHaveValue('19:00')
  })

  it('findLayout returns undefined for an unknown slug', () => {
    expect(findLayout('nope')).toBeUndefined()
    expect(findLayout(undefined)).toBeUndefined()
    expect(findLayout('list')?.slug).toBe('list')
  })
})
