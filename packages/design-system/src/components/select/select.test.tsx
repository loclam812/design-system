import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { type ComponentProps, useState } from 'react'
import { blockWhile } from '../../lib/block-while.js'
import { Field, FieldControl, FieldLabel } from '../field/field.js'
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

describe('Select clear', () => {
  function Clearable({ initial = 'becker', disabled, onClear, label }: { initial?: string; disabled?: boolean; onClear?: () => void; label?: string }) {
    const [value, setValue] = useState(initial)
    return (
      <>
        <Select value={value} onValueChange={setValue} disabled={disabled}>
          <SelectTrigger aria-label="Doctor" labels={{ clear: label }} onClear={() => { setValue(''); onClear?.() }}>
            <SelectValue placeholder="Choose a doctor" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="becker">Dr. Lukas Becker</SelectItem>
          </SelectContent>
        </Select>
        <button type="button">After</button>
      </>
    )
  }
  const clear = () => screen.queryByRole('button', { name: 'Clear Doctor' })

  it('shows no ✕ without onClear, without a value, or when disabled', () => {
    renderSelect()
    expect(clear()).toBeNull()
    render(<Clearable initial="" />)
    expect(clear()).toBeNull()
    render(<Clearable disabled />)
    expect(clear()).toBeNull()
  })

  it('clears on a press, shows the placeholder and keeps focus on the trigger', async () => {
    const onClear = vi.fn()
    render(<Clearable onClear={onClear} label="Empty" />)
    await userEvent.click(screen.getByRole('button', { name: 'Empty Doctor' }))
    expect(onClear).toHaveBeenCalledOnce()
    const trigger = screen.getByRole('combobox', { name: 'Doctor' })
    expect(trigger).toHaveFocus()
    expect(trigger).toHaveTextContent('Choose a doctor')
    expect(screen.queryByRole('button', { name: 'Empty Doctor' })).toBeNull()
  })

  it.each(['{Delete}', '{Backspace}'])('clears with %s on the closed trigger and keeps the ✕ out of the tab order', async (key) => {
    const onClear = vi.fn()
    render(<Clearable onClear={onClear} />)
    await userEvent.tab()
    await userEvent.tab()
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus()
    await userEvent.tab({ shift: true })
    await userEvent.keyboard(key)
    expect(onClear).toHaveBeenCalledOnce()
  })

  const field = (props: Partial<ComponentProps<typeof SelectTrigger>>, onClear: (() => void) | undefined = () => {}) => (
    <Select defaultValue="becker">
      <SelectTrigger aria-label="Doctor" onClear={onClear} {...props}>
        <SelectValue placeholder="Choose a doctor" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="becker">Dr. Lukas Becker</SelectItem>
      </SelectContent>
    </Select>
  )

  it.each([{ 'aria-readonly': true }, { loading: true }])('shows no ✕ on a trigger with %o', (props) => {
    render(field(props))
    expect(clear()).toBeNull()
  })

  it('names the ✕ after a field that is named by a Field label', () => {
    render(
      <Field>
        <FieldLabel>Family doctor</FieldLabel>
        <Select defaultValue="becker">
          <FieldControl>
            <SelectTrigger onClear={() => {}}>
              <SelectValue />
            </SelectTrigger>
          </FieldControl>
          <SelectContent>
            <SelectItem value="becker">Dr. Lukas Becker</SelectItem>
          </SelectContent>
        </Select>
      </Field>,
    )
    expect(screen.getByRole('button', { name: 'Clear Family doctor' })).toBeInTheDocument()
  })

  it('keeps focus on the trigger when onClear is only given while there is a value', async () => {
    function Parent() {
      const [value, setValue] = useState('becker')
      return (
        <Select value={value} onValueChange={setValue}>
          <SelectTrigger aria-label="Doctor" onClear={value ? () => setValue('') : undefined}>
            <SelectValue placeholder="Choose a doctor" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="becker">Dr. Lukas Becker</SelectItem>
          </SelectContent>
        </Select>
      )
    }
    render(<Parent />)
    await userEvent.tab()
    const trigger = screen.getByRole('combobox', { name: 'Doctor' })
    await userEvent.keyboard('{Delete}')
    expect(trigger).toBeInTheDocument()
    expect(trigger).toHaveFocus()
    expect(clear()).toBeNull()
  })

  it('keeps focus on the trigger when onClear arrives with the first pick', async () => {
    function Parent() {
      const [value, setValue] = useState('')
      return (
        <Select value={value} onValueChange={setValue}>
          <SelectTrigger aria-label="Doctor" onClear={value ? () => setValue('') : undefined}>
            <SelectValue placeholder="Choose a doctor" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="becker">Dr. Lukas Becker</SelectItem>
          </SelectContent>
        </Select>
      )
    }
    render(<Parent />)
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(screen.getByRole('combobox', { name: 'Doctor' })).toHaveFocus())
    expect(screen.getByRole('combobox', { name: 'Doctor' })).toHaveTextContent('Dr. Lukas Becker')
  })

  it('does not take focus when a value arrives from outside', async () => {
    function Parent() {
      const [value, setValue] = useState('')
      return (
        <>
          <button type="button" onClick={() => setValue('becker')}>Load</button>
          <Select value={value} onValueChange={setValue}>
            <SelectTrigger aria-label="Doctor" onClear={value ? () => setValue('') : undefined}>
              <SelectValue placeholder="Choose a doctor" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="becker">Dr. Lukas Becker</SelectItem>
            </SelectContent>
          </Select>
        </>
      )
    }
    render(<Parent />)
    await userEvent.click(screen.getByRole('button', { name: 'Load' }))
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(screen.getByRole('button', { name: 'Load' })).toHaveFocus()
  })

  it.each(['w-40', 'flex-1', 'w-full'])('lets the wrapper follow %s on the trigger', (size) => {
    render(field({ className: size }))
    const trigger = screen.getByRole('combobox', { name: 'Doctor' })
    expect(trigger).toHaveClass(size)
    expect(trigger.parentElement).toHaveClass('w-full', 'not-has-[>.w-full]:w-auto', 'has-[>.flex-1]:flex-1')
    expect(clear()).toHaveClass('me-8')
  })

  it('shows the ✕ once a value is picked', async () => {
    render(<Clearable initial="" />)
    await userEvent.click(screen.getByRole('combobox', { name: 'Doctor' }))
    await userEvent.click(await screen.findByRole('option', { name: 'Dr. Lukas Becker' }))
    expect(await screen.findByRole('button', { name: 'Clear Doctor' })).toBeInTheDocument()
  })
})
