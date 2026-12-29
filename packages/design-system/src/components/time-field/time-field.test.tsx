import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { DirectionProvider } from '../../lib/direction.js'
import { Field, FieldControl, FieldLabel, FieldMessage } from '../field/field.js'
import { TimeField, type TimeFieldProps } from './time-field.js'
import { isTime } from './time-text.js'

function setup(props: TimeFieldProps = {}) {
  const onValueChange = vi.fn()
  const view = render(<TimeField aria-label="Opens at" onValueChange={onValueChange} {...props} />)
  return { ...view, onValueChange, user: userEvent.setup() }
}

const field = () => screen.getByRole<HTMLInputElement>('spinbutton', { name: 'Opens at' })
const sent = (container: HTMLElement) => container.querySelector<HTMLInputElement>('input[type="hidden"]')!.value
const reported = (onValueChange: ReturnType<typeof vi.fn>) => onValueChange.mock.calls.map(([value]) => value)

describe('TimeField', () => {
  it('puts back the time the product holds when it did not take the typed one', async () => {
    const { user } = setup({ value: '09:00' })
    await user.clear(field())
    await user.type(field(), '1000')
    await user.tab()
    expect(field()).toHaveValue('09:00')
  })

  it('empties a typed time on leaving when the product holds null', async () => {
    const { user } = setup({ value: null })
    await user.type(field(), '1000')
    await user.tab()
    expect(field()).toHaveValue('')
  })

  it('is an empty text field with a numeric keyboard and the format as placeholder', () => {
    setup()
    expect(field()).toHaveValue('')
    expect(field()).toHaveAttribute('type', 'text')
    expect(field()).toHaveAttribute('inputmode', 'numeric')
    expect(field()).toHaveAttribute('placeholder', 'hh:mm')
    expect(field()).toHaveClass('tabular-nums')
  })

  it('takes another placeholder', () => {
    setup({ placeholder: 'ss:dd' })
    expect(field()).toHaveAttribute('placeholder', 'ss:dd')
  })

  it('reports what the text reads as on each keystroke that changes it, without rewriting', async () => {
    const { user, onValueChange } = setup()
    await user.type(field(), '0930')
    expect(reported(onValueChange)).toEqual(['00:00', '09:00', '093', '09:30'])
    expect(field()).toHaveValue('0930')
    await user.clear(field())
    expect(onValueChange).toHaveBeenLastCalledWith(null)
  })

  it('does not report a keystroke that reads the same', async () => {
    const { user, onValueChange } = setup()
    await user.type(field(), '9 ')
    expect(reported(onValueChange)).toEqual(['09:00'])
  })

  it('rewrites a time on blur', async () => {
    const { user, onValueChange } = setup()
    await user.type(field(), '930')
    expect(field()).toHaveValue('930')
    await user.tab()
    expect(field()).toHaveValue('09:30')
    expect(onValueChange).toHaveBeenLastCalledWith('09:30')
    expect(onValueChange).toHaveBeenCalledTimes(3)
  })

  it('rewrites a time on Enter', async () => {
    const { user } = setup()
    await user.type(field(), '9.30{Enter}')
    expect(field()).toHaveValue('09:30')
    expect(field()).toHaveFocus()
  })

  it('keeps a text that is not a time on blur and Enter', async () => {
    const { user, onValueChange } = setup()
    await user.type(field(), '25:00{Enter}')
    await user.tab()
    expect(field()).toHaveValue('25:00')
    expect(onValueChange).toHaveBeenLastCalledWith('25:00')
  })

  it('leaves an untouched field alone', async () => {
    const { user, onValueChange } = setup({ defaultValue: '9' })
    await user.click(field())
    await user.keyboard('{Enter}')
    await user.tab()
    expect(field()).toHaveValue('9')
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('replaces the text when the product sets another time, and empties it for null', () => {
    const { rerender } = render(<TimeField aria-label="Opens at" value="09:30" />)
    expect(field()).toHaveValue('09:30')
    rerender(<TimeField aria-label="Opens at" value="17:45" />)
    expect(field()).toHaveValue('17:45')
    rerender(<TimeField aria-label="Opens at" value={null} />)
    expect(field()).toHaveValue('')
  })

  it('keeps the typed text while the value the product holds reads the same or is not a time', async () => {
    const onValueChange = vi.fn()
    function Product() {
      const [value, setValue] = useState<string | null>(null)
      return (
        <>
          <TimeField aria-label="Opens at" value={value} onValueChange={(next) => (onValueChange(next), setValue(next))} />
          <button type="button" onClick={() => setValue('soon')}>Set a text</button>
          <button type="button" onClick={() => setValue(null)}>Reset</button>
        </>
      )
    }
    render(<Product />)
    const user = userEvent.setup()
    await user.type(field(), '930')
    expect(field()).toHaveValue('930')
    await user.click(screen.getByRole('button', { name: 'Set a text' }))
    expect(field()).toHaveValue('09:30')
    await user.click(screen.getByRole('button', { name: 'Reset' }))
    expect(field()).toHaveValue('')
    await user.type(field(), '9')
    expect(onValueChange).toHaveBeenLastCalledWith('09:00')
  })

  it('leaves the typing of a product that stores only real times', async () => {
    function Product() {
      const [value, setValue] = useState<string | null>(null)
      return (
        <TimeField
          aria-label="Opens at"
          name="opens"
          value={value}
          onValueChange={(next) => {
            if (isTime(next)) setValue(next)
          }}
        />
      )
    }
    const { container } = render(<Product />)
    const user = userEvent.setup()
    await user.type(field(), '1745')
    expect(field()).toHaveValue('1745')
    await user.tab()
    expect(field()).toHaveValue('17:45')
    expect(sent(container)).toBe('17:45')
  })

  it.each(['ltr', 'rtl'] as const)('keeps the digits left to right at the start side of a %s page', (dir) => {
    render(
      <DirectionProvider dir={dir}>
        <TimeField aria-label="Opens at" />
      </DirectionProvider>,
    )
    expect(field()).toHaveAttribute('dir', 'ltr')
    expect(field().classList.contains('text-end')).toBe(dir === 'rtl')
  })

  it('steps by one minute with the arrows, ten with Shift', async () => {
    const { user, onValueChange } = setup({ defaultValue: '09:30' })
    await user.click(field())
    await user.keyboard('{ArrowUp}')
    expect(field()).toHaveValue('09:31')
    await user.keyboard('{ArrowDown}{ArrowDown}')
    expect(field()).toHaveValue('09:29')
    await user.keyboard('{Shift>}{ArrowUp}{/Shift}')
    expect(field()).toHaveValue('09:39')
    expect(reported(onValueChange)).toEqual(['09:31', '09:30', '09:29', '09:39'])
  })

  it('leaves arrows with Alt, Control or Meta to the browser', () => {
    setup({ defaultValue: '09:30' })
    for (const modifier of ['altKey', 'ctrlKey', 'metaKey']) {
      expect(fireEvent.keyDown(field(), { key: 'ArrowUp', [modifier]: true })).toBe(true)
    }
    expect(field()).toHaveValue('09:30')
  })

  it('steps by step and stops at min and max', async () => {
    const { user } = setup({ defaultValue: '09:00', step: 45, min: '08:30', max: '10:00' })
    await user.click(field())
    await user.keyboard('{ArrowUp}')
    expect(field()).toHaveValue('09:45')
    await user.keyboard('{ArrowUp}')
    expect(field()).toHaveValue('10:00')
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}')
    expect(field()).toHaveValue('08:30')
  })

  it('does not wrap at either end of the day', async () => {
    const { user, onValueChange } = setup({ defaultValue: '23:58', step: 30 })
    await user.click(field())
    await user.keyboard('{ArrowUp}{ArrowUp}')
    expect(field()).toHaveValue('23:59')
    expect(onValueChange).toHaveBeenCalledTimes(1)
    await user.clear(field())
    await user.type(field(), '010{ArrowDown}')
    expect(field()).toHaveValue('00:00')
    await user.keyboard('{ArrowDown}')
    expect(field()).toHaveValue('00:00')
  })

  it.each([
    ['empty', '', '{ArrowUp}', '08:00', '08:00'],
    ['empty', '', '{ArrowDown}', '08:00', '08:00'],
    ['empty', '', '{ArrowUp}', undefined, '00:00'],
    ['unreadable', 'soon', '{ArrowDown}', '08:00', '08:00'],
    ['unreadable', 'soon', '{ArrowUp}', undefined, '00:00'],
  ])('writes min, else 00:00, on the first press from an %s field (%j, %s, min %s)', async (_, defaultValue, key, min, written) => {
    const { user, onValueChange } = setup({ defaultValue, min, step: 15 })
    await user.click(field())
    await user.keyboard(key)
    expect(field()).toHaveValue(written)
    expect(onValueChange).toHaveBeenLastCalledWith(written)
  })

  it('reports a typed time outside min and max as that time', async () => {
    const { user, onValueChange } = setup({ min: '09:00', max: '17:00' })
    await user.type(field(), '1830')
    await user.tab()
    expect(field()).toHaveValue('18:30')
    expect(onValueChange).toHaveBeenLastCalledWith('18:30')
  })

  it('tells assistive tech the time and its limits', () => {
    setup({ defaultValue: '09:30', min: '08:00', max: '17:00' })
    expect(field()).toHaveAttribute('aria-valuenow', '570')
    expect(field()).toHaveAttribute('aria-valuetext', '09:30')
    expect(field()).toHaveAttribute('aria-valuemin', '480')
    expect(field()).toHaveAttribute('aria-valuemax', '1020')
  })

  it('submits HH:mm, the typed text when it is not a time, and an empty string when empty', async () => {
    const { user, container } = setup({ name: 'opens' })
    expect(sent(container)).toBe('')
    expect(container.querySelector('input[type="hidden"]')).toHaveAttribute('name', 'opens')
    expect(field()).not.toHaveAttribute('name')
    await user.type(field(), '930')
    expect(sent(container)).toBe('09:30')
    await user.type(field(), '9')
    expect(sent(container)).toBe('9309')
  })

  it('lets Enter submit the surrounding form with the written time', async () => {
    const onSubmit = vi.fn()
    render(
      <form
        onSubmit={(event) => {
          event.preventDefault()
          onSubmit(new FormData(event.currentTarget).get('opens'))
        }}
      >
        <TimeField aria-label="Opens at" name="opens" />
        <button type="submit">Save</button>
      </form>,
    )
    await userEvent.setup().type(field(), '930{Enter}')
    expect(onSubmit).toHaveBeenCalledWith('09:30')
    expect(field()).toHaveValue('09:30')
  })

  it('does not take input or steps while disabled, and submits nothing', async () => {
    const { user, container, onValueChange } = setup({ name: 'opens', defaultValue: '09:30', disabled: true })
    expect(field()).toBeDisabled()
    expect(container.querySelector('input[type="hidden"]')).toBeDisabled()
    await user.type(field(), '1{ArrowUp}')
    expect(field()).toHaveValue('09:30')
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('does not change while read-only, and still submits', async () => {
    const { user, container, onValueChange } = setup({ name: 'opens', defaultValue: '09:30', readOnly: true })
    await user.type(field(), '1{ArrowUp}{ArrowDown}')
    expect(field()).toHaveAttribute('readonly')
    expect(field()).toHaveValue('09:30')
    expect(sent(container)).toBe('09:30')
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('takes its name, description and invalid state from the Field', () => {
    render(
      <Field error="Enter a time like 09:30" required>
        <FieldLabel>Opens at</FieldLabel>
        <FieldControl>
          <TimeField />
        </FieldControl>
        <FieldMessage />
      </Field>,
    )
    expect(field()).toHaveAccessibleDescription('Enter a time like 09:30')
    expect(field()).toHaveAttribute('aria-invalid', 'true')
    expect(field()).toHaveAttribute('aria-required', 'true')
  })

  it('still calls the input handlers', async () => {
    const handlers = { onFocus: vi.fn(), onBlur: vi.fn(), onKeyDown: vi.fn((event) => event.key !== 'Tab' && event.preventDefault()) }
    const { user } = setup({ ...handlers, defaultValue: '09:30' })
    await user.click(field())
    await user.keyboard('{ArrowUp}')
    await user.tab()
    expect(handlers.onFocus).toHaveBeenCalled()
    expect(handlers.onBlur).toHaveBeenCalled()
    expect(field()).toHaveValue('09:30')
  })
})
