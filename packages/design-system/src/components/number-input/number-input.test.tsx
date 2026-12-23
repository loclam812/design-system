import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { Field, FieldControl, FieldLabel, FieldMessage } from '../field/field.js'
import { NumberInput, type NumberInputProps, parseNumber } from './number-input.js'

function Controlled({ initial = null, onValue, ...props }: Partial<NumberInputProps> & { initial?: number | null; onValue?: (value: number | null) => void }) {
  const [value, setValue] = useState<number | null>(initial)
  return (
    <NumberInput
      aria-label="Amount"
      value={value}
      onValueChange={(next) => {
        setValue(next)
        onValue?.(next)
      }}
      {...props}
    />
  )
}

const box = () => screen.getByRole('spinbutton', { name: 'Amount' })

describe('NumberInput', () => {
  it('reads the locale, shows raw text while focused and formats on blur', async () => {
    const user = userEvent.setup()
    const onValue = vi.fn()
    render(<><Controlled locale="de-DE" decimals={2} onValue={onValue} /><button type="button">after</button></>)
    await user.type(box(), '1234,5')
    expect(onValue).toHaveBeenLastCalledWith(1234.5)
    expect(box()).toHaveValue('1234,5')
    await user.tab()
    expect(box()).toHaveValue('1.234,50')
    await user.click(box())
    expect(box()).toHaveValue('1234,50')
  })

  it('commits once when a stepper button is clicked while the field has focus', async () => {
    const user = userEvent.setup()
    const onValueCommit = vi.fn()
    render(<Controlled initial={3} stepper onValueCommit={onValueCommit} />)
    await user.click(box())
    await user.click(screen.getByRole('button', { name: 'Increase' }))
    expect(onValueCommit.mock.calls).toEqual([[4]])
    expect(box()).toHaveFocus()
  })

  it('steps by a step written in exponent form', async () => {
    const user = userEvent.setup()
    const onValue = vi.fn()
    render(<Controlled initial={0} step={1e-7} onValue={onValue} />)
    await user.type(box(), '{ArrowUp}')
    expect(onValue).toHaveBeenLastCalledWith(1e-7)
  })

  it('keeps text that is not a number, and reports it as NaN', async () => {
    const user = userEvent.setup()
    const onValue = vi.fn()
    render(<><Controlled locale="en-US" onValue={onValue} /><button type="button">after</button></>)
    await user.type(box(), '12a')
    expect(onValue).toHaveBeenLastCalledWith(Number.NaN)
    await user.tab()
    expect(box()).toHaveValue('12a')
  })

  it('reports an empty field as null, never 0', async () => {
    const user = userEvent.setup()
    const onValue = vi.fn()
    render(<Controlled initial={5} onValue={onValue} />)
    await user.clear(box())
    expect(onValue).toHaveBeenLastCalledWith(null)
  })

  it('steps with the arrow keys, ten steps with Shift, and stops at the limits', async () => {
    const user = userEvent.setup()
    const onValueCommit = vi.fn()
    render(<Controlled initial={5} min={1} max={20} onValueCommit={onValueCommit} />)
    await user.click(box())
    await user.keyboard('{ArrowUp}')
    expect(box()).toHaveValue('6')
    expect(onValueCommit).not.toHaveBeenCalled()
    await user.keyboard('{Shift>}{ArrowUp}{/Shift}')
    expect(box()).toHaveValue('16')
    await user.keyboard('{Shift>}{ArrowUp}{/Shift}')
    expect(box()).toHaveValue('20')
    await user.keyboard('{Shift>}{ArrowDown}{ArrowDown}{ArrowDown}{/Shift}')
    expect(box()).toHaveValue('1')
    expect(box()).toHaveAttribute('aria-valuenow', '1')
    expect(box()).toHaveAttribute('aria-valuemin', '1')
    expect(box()).toHaveAttribute('aria-valuemax', '20')
  })

  it('steps decimals without floating-point noise', async () => {
    const user = userEvent.setup()
    render(<Controlled initial={0.2} step={0.1} locale="en-US" />)
    await user.click(box())
    await user.keyboard('{ArrowUp}')
    expect(box()).toHaveValue('0.3')
  })

  it('offers + and − for counts, disabled at the limits', async () => {
    const user = userEvent.setup()
    const onValueCommit = vi.fn()
    render(<Controlled initial={49} min={1} max={50} stepper onValueCommit={onValueCommit} />)
    await user.click(screen.getByRole('button', { name: 'Increase' }))
    expect(box()).toHaveValue('50')
    expect(onValueCommit).toHaveBeenLastCalledWith(50)
    expect(screen.getByRole('button', { name: 'Increase' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Decrease' }))
    expect(box()).toHaveValue('49')
  })

  it('names its − and + from labels', () => {
    render(<Controlled initial={2} stepper labels={{ decrease: 'Verringern', increase: 'Erhöhen' }} />)
    expect(screen.getByRole('button', { name: 'Verringern' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Erhöhen' })).toBeInTheDocument()
  })

  it('commits on blur and on Enter, for settings that apply on change', async () => {
    const user = userEvent.setup()
    const onValueCommit = vi.fn()
    render(<><Controlled onValueCommit={onValueCommit} /><button type="button">after</button></>)
    await user.type(box(), '30{Enter}')
    expect(onValueCommit).toHaveBeenLastCalledWith(30)
    await user.type(box(), '0')
    await user.tab()
    expect(onValueCommit).toHaveBeenLastCalledWith(300)
  })

  it('takes its label, error and required state from Field, shows its unit, and submits the plain number', () => {
    const { container } = render(
      <form>
        <Field required error="Enter 1 to 365.">
          <FieldLabel>Book up to</FieldLabel>
          <FieldControl><NumberInput name="days" defaultValue={1234.5} unit="days" locale="en-US" /></FieldControl>
          <FieldMessage />
        </Field>
      </form>,
    )
    const input = screen.getByRole('spinbutton', { name: /Book up to/ })
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Enter 1 to 365.')
    expect(input).toHaveValue('1,234.5')
    expect(input).toHaveAttribute('inputmode', 'decimal')
    expect(screen.getByText('days')).toHaveAttribute('aria-hidden', 'true')
    expect(container.querySelector<HTMLInputElement>('input[type=hidden][name=days]')?.value).toBe('1234.5')
  })

  it('asks for the numeric keypad for whole numbers', () => {
    render(<Controlled decimals={0} />)
    expect(box()).toHaveAttribute('inputmode', 'numeric')
  })

  it('shows an empty field on focus after the form resets the value to null', async () => {
    const user = userEvent.setup()
    const { rerender } = render(<NumberInput aria-label="Amount" value={null} onValueChange={() => {}} />)
    await user.type(box(), '12')
    await user.tab()
    rerender(<NumberInput aria-label="Amount" value={null} onValueChange={() => {}} />)
    await user.click(box())
    expect(box()).toHaveValue('')
  })

  it('keeps the fraction when stepping a value that has decimals and no decimals prop', async () => {
    const user = userEvent.setup()
    const onValue = vi.fn()
    render(<Controlled initial={2.5} onValue={onValue} />)
    await user.click(box())
    await user.keyboard('{ArrowUp}')
    expect(onValue).toHaveBeenLastCalledWith(3.5)
  })

  it('reads a typographic minus sign as negative', () => {
    expect(parseNumber('\u221255', 'sv-SE')).toBe(-55)
  })

  it('does not take a dot typed as the decimal point for a thousands separator', () => {
    expect(parseNumber('12.50', 'de-DE')).toBeNaN()
    expect(parseNumber('1.2.3', 'de-DE')).toBeNaN()
    expect(parseNumber('1.234,5', 'de-DE')).toBe(1234.5)
    expect(parseNumber('1.234.567', 'de-DE')).toBe(1234567)
  })

  it('reads each locale grouping, and rejects separators in the wrong place', () => {
    expect(parseNumber('12,34,567.5', 'en-IN')).toBe(1234567.5)
    expect(parseNumber('1,00,000', 'en-IN')).toBe(100000)
    expect(parseNumber('1,234,567', 'en-IN')).toBe(1234567)
    expect(parseNumber('12,3,4', 'en-IN')).toBeNaN()
    expect(parseNumber('1,234.5', 'en-US')).toBe(1234.5)
    expect(parseNumber('1,5', 'en-US')).toBeNaN()
    expect(parseNumber('12,34,567', 'en-US')).toBeNaN()
    expect(parseNumber('12.50', 'de-DE')).toBeNaN()
    expect(parseNumber('1.234,5', 'de-DE')).toBe(1234.5)
    expect(parseNumber('1\u202f234,5', 'fr-FR')).toBe(1234.5)
    expect(parseNumber('1 234,5', 'fr-FR')).toBe(1234.5)
    expect(parseNumber('12,50', 'fr-FR')).toBe(12.5)
  })
})

describe('NumberInput accessibility', () => {
  it('exposes the value range and text as a spinbutton, and leaves the value out when empty', () => {
    const { unmount } = render(<Controlled initial={5} min={1} max={9} decimals={0} />)
    expect(box()).toHaveAttribute('aria-valuenow', '5')
    expect(box()).toHaveAttribute('aria-valuemin', '1')
    expect(box()).toHaveAttribute('aria-valuemax', '9')
    expect(box()).toHaveAttribute('aria-valuetext', '5')
    unmount()
    render(<Controlled initial={null} min={1} max={9} />)
    expect(box()).not.toHaveAttribute('aria-valuenow')
  })

  it('skips the − and + buttons in the Tab order and keeps focus in the field when they are pressed', async () => {
    const user = userEvent.setup()
    render(<Controlled initial={3} stepper />)
    await user.tab()
    expect(box()).toHaveFocus()
    await user.tab()
    expect(box()).not.toHaveFocus()
    expect(screen.getByRole('button', { name: 'Increase' })).not.toHaveFocus()
    await user.click(box())
    await user.click(screen.getByRole('button', { name: 'Increase' }))
    expect(box()).toHaveFocus()
  })
})

describe('NumberInput rounding on blur', () => {
  it.each([['12.345', '12.35'], ['1.005', '1.01']])('submits and reports %s as the %s it shows', async (typed, rounded) => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    const onValueCommit = vi.fn()
    const { container } = render(
      <>
        <NumberInput aria-label="Amount" name="price" locale="en-US" decimals={2} onValueChange={onValueChange} onValueCommit={onValueCommit} />
        <button type="button">after</button>
      </>,
    )
    await user.type(box(), typed)
    await user.tab()
    expect(box()).toHaveValue(rounded)
    expect(box()).toHaveAttribute('aria-valuenow', rounded)
    expect(container.querySelector('input[name=price]')).toHaveValue(rounded)
    expect(onValueChange).toHaveBeenLastCalledWith(Number(rounded))
    expect(onValueCommit.mock.calls).toEqual([[Number(rounded)]])
  })

  it('leaves a read-only value alone', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<NumberInput aria-label="Amount" decimals={2} readOnly defaultValue={12.345} onValueChange={onValueChange} />)
    await user.tab()
    await user.tab()
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('rounds on Enter too, so a form submitted from the field sends the number it shows', async () => {
    const user = userEvent.setup()
    const onValueCommit = vi.fn()
    const submitted = vi.fn()
    render(
      <form onSubmit={(event) => { event.preventDefault(); submitted(new FormData(event.currentTarget).get('price')) }}>
        <NumberInput aria-label="Amount" name="price" locale="en-US" decimals={2} onValueCommit={onValueCommit} />
        <button type="submit">Save</button>
      </form>,
    )
    await user.type(box(), '12.345{Enter}')
    expect(onValueCommit.mock.calls).toEqual([[12.35]])
    expect(submitted).toHaveBeenCalledWith('12.35')
    expect(box()).toHaveValue('12.35')
  })
})
