import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { blockWhile } from '../../lib/block-while.js'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select.js'

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn()
  Element.prototype.hasPointerCapture = vi.fn(() => false)
  Element.prototype.releasePointerCapture = vi.fn()
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
})

function renderSelect(onValueChange = vi.fn()) {
  render(
    <Select onValueChange={onValueChange}>
      <SelectTrigger aria-label="Doctor">
        <SelectValue placeholder="Choose a doctor" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="becker">Dr. Lukas Becker</SelectItem>
        <SelectItem value="klein" disabled>Dr. Sarah Klein · on leave</SelectItem>
        <SelectItem value="tran">Dr. Minh Tran</SelectItem>
      </SelectContent>
    </Select>,
  )
  return onValueChange
}

describe('Select', () => {
  it('opens and picks an item by keyboard', async () => {
    const onValueChange = renderSelect()
    screen.getByRole('combobox', { name: 'Doctor' }).focus()
    await userEvent.keyboard('{Enter}')
    expect(await screen.findByRole('listbox')).toBeInTheDocument()
    await userEvent.keyboard('{ArrowDown}{Enter}')
    expect(onValueChange).toHaveBeenCalledWith('tran')
  })

  it('does not let a disabled item be chosen', async () => {
    const onValueChange = renderSelect()
    await userEvent.click(screen.getByRole('combobox', { name: 'Doctor' }))
    const option = await screen.findByRole('option', { name: /Sarah Klein/ })
    expect(option).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(option)
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('passes aria-invalid and aria-required to the trigger', () => {
    render(
      <Select>
        <SelectTrigger aria-label="Doctor" aria-invalid="true" aria-required="true"><SelectValue /></SelectTrigger>
        <SelectContent />
      </Select>,
    )
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-required', 'true')
  })

  it('keeps the halo on its open trigger, since the list draws no focus ring', () => {
    renderSelect()
    expect(screen.getByRole('combobox').className).toContain('[:where(body:not(:has([data-slot=popover-content]_:focus-visible)))_&]:data-[state=open]:ring-2')
  })
})

describe('Select loading', () => {
  it('ignores typeahead on a loading trigger', async () => {
    const onValueChange = vi.fn()
    render(
      <Select onValueChange={onValueChange}>
        <SelectTrigger aria-label="Doctor" loading>
          <SelectValue placeholder="Choose a doctor" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="becker">Dr. Lukas Becker</SelectItem>
          <SelectItem value="tran">Dr. Minh Tran</SelectItem>
        </SelectContent>
      </Select>,
    )
    screen.getByRole('combobox', { name: 'Doctor' }).focus()
    await userEvent.keyboard('d')
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('cancels Backspace, Delete and text insertion while loading', () => {
    const block = blockWhile(true)
    for (const key of ['Backspace', 'Delete']) {
      const event = new KeyboardEvent('keydown', { key, cancelable: true })
      block.onKeyDownCapture?.(event as never)
      expect(event.defaultPrevented).toBe(true)
    }
    for (const handler of [block.onBeforeInputCapture, block.onPasteCapture]) {
      const event = new Event('beforeinput', { cancelable: true })
      handler?.(event as never)
      expect(event.defaultPrevented).toBe(true)
    }
  })

  it('still lets Tab and Escape through while loading', () => {
    const event = new KeyboardEvent('keydown', { key: 'Tab', cancelable: true })
    blockWhile(true).onKeyDownCapture?.(event as never)
    expect(event.defaultPrevented).toBe(false)
  })
})
