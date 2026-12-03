import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Field, FieldControl, FieldLabel } from '../field/field.js'
import { Input } from '../input/input.js'
import { Link } from '../link/link.js'
import { SettingRow } from '../setting-row/setting-row.js'
import { Switch } from '../switch/switch.js'
import { ContextualHelp } from './contextual-help.js'

function PriceField() {
  return (
    <>
      <Field>
        <FieldLabel
          contextualHelp={
            <ContextualHelp label="Price (EUR)" title="Price">
              Enter the price customers pay, VAT included. <Link href="#tax">Tax settings</Link>
            </ContextualHelp>
          }
        >
          Price (EUR)
        </FieldLabel>
        <FieldControl><Input /></FieldControl>
      </Field>
      <Field>
        <FieldLabel contextualHelp={<ContextualHelp label="Stock" title="Stock">Pieces you can ship today.</ContextualHelp>}>Stock</FieldLabel>
        <FieldControl><Input /></FieldControl>
      </Field>
    </>
  )
}

const trigger = (name = 'About Price (EUR)') => screen.getByRole('button', { name })

describe('ContextualHelp', () => {
  it('opens on click into a dialog named by its title, and Escape returns focus to the button', async () => {
    const user = userEvent.setup()
    render(<PriceField />)
    expect(trigger()).toHaveAttribute('aria-expanded', 'false')
    await user.click(trigger())
    const dialog = screen.getByRole('dialog', { name: 'Price' })
    expect(dialog).toHaveTextContent('Enter the price customers pay, VAT included.')
    expect(dialog).toContainElement(document.activeElement as HTMLElement)
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(trigger()).toHaveFocus()
  })

  it('opens with Enter and Space, never on hover', async () => {
    const user = userEvent.setup()
    render(<PriceField />)
    await user.hover(trigger())
    expect(screen.queryByRole('dialog')).toBeNull()
    trigger().focus()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('dialog', { name: 'Price' })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    await user.keyboard(' ')
    expect(screen.getByRole('dialog', { name: 'Price' })).toBeInTheDocument()
  })

  it('closes when Tab leaves the panel and moves on to the next control after the button', async () => {
    const user = userEvent.setup()
    render(<PriceField />)
    await user.click(trigger())
    const link = screen.getByRole('link', { name: 'Tax settings' })
    link.focus()
    await user.tab()
    await act(() => new Promise((resolve) => setTimeout(resolve, 20)))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('textbox', { name: 'Price (EUR)' })).toHaveFocus()
  })

  it('closes when Shift+Tab leaves the panel and returns focus to the button', async () => {
    const user = userEvent.setup()
    render(<PriceField />)
    await user.click(trigger())
    screen.getByRole('link', { name: 'Tax settings' }).focus()
    await user.tab({ shift: true })
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(trigger()).toHaveFocus()
  })

  it('closes the open one when another opens', async () => {
    const user = userEvent.setup()
    render(<PriceField />)
    await user.click(trigger())
    await user.click(trigger('About Stock'))
    expect(screen.getAllByRole('dialog')).toHaveLength(1)
    expect(screen.getByRole('dialog', { name: 'Stock' })).toBeInTheDocument()
  })

  it('sits outside the label, so the field keeps its own name and a label click focuses the field', async () => {
    const user = userEvent.setup()
    render(<PriceField />)
    const field = screen.getByRole('textbox', { name: 'Price (EUR)' })
    expect(trigger().closest('label')).toBeNull()
    await user.click(screen.getByText('Price (EUR)', { selector: 'label' }))
    expect(field).toHaveFocus()
  })

  it('sits after a SettingRow title, outside its label', () => {
    render(
      <SettingRow title="Online booking" description="Let people book from the website." contextualHelp={<ContextualHelp label="Online booking" title="Online booking">People see free slots.</ContextualHelp>}>
        <FieldControl><Switch /></FieldControl>
      </SettingRow>,
    )
    expect(screen.getByRole('switch', { name: 'Online booking' })).toBeInTheDocument()
    expect(trigger('About Online booking').closest('label')).toBeNull()
  })

  it('stays enabled when its field is disabled', () => {
    render(
      <Field disabled>
        <FieldLabel contextualHelp={<ContextualHelp label="Stock" title="Stock">Locked on the Free plan.</ContextualHelp>}>Stock</FieldLabel>
        <FieldControl><Input /></FieldControl>
      </Field>,
    )
    expect(trigger('About Stock')).toBeEnabled()
  })

  it('names its button from labels, and caps the panel width', async () => {
    const user = userEvent.setup()
    render(<ContextualHelp label="Preis" title="Preis" labels={{ trigger: (label) => `Mehr zu ${label}` }}>Inklusive MwSt.</ContextualHelp>)
    await user.click(screen.getByRole('button', { name: 'Mehr zu Preis' }))
    expect(screen.getByRole('dialog', { name: 'Preis' })).toHaveClass('max-w-70')
  })
})
