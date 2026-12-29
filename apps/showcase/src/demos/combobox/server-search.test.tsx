import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import ServerSearch from './server-search'

describe('combobox server search demo', () => {
  it('heads the rows shown before typing as recent ones', async () => {
    const user = userEvent.setup()
    render(<ServerSearch />)
    await user.click(screen.getByRole('combobox', { name: 'Supplier' }))
    expect(screen.getByRole('group', { name: 'Recent' })).toBeInTheDocument()
  })

  it('fails with Retry while "Search fails" is on, and answers once it is off', async () => {
    const user = userEvent.setup()
    render(<ServerSearch />)
    await user.click(screen.getByRole('switch', { name: 'Search fails' }))
    await user.click(screen.getByRole('combobox', { name: 'Supplier' }))
    await user.type(screen.getByRole('combobox', { name: 'Search suppliers' }), 'web')
    expect(await screen.findByRole('button', { name: 'Retry' }, { timeout: 3000 })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    await user.click(screen.getByRole('switch', { name: 'Search fails' }))
    await user.click(screen.getByRole('combobox', { name: 'Supplier' }))
    await user.type(screen.getByRole('combobox', { name: 'Search suppliers' }), 'web')
    expect(await screen.findByRole('option', { name: /Webstuhl AG Blocked: unpaid invoices/ }, { timeout: 3000 })).toHaveAttribute('aria-disabled', 'true')
  })
})
