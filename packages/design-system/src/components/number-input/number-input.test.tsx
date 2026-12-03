import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { Field, FieldControl, FieldLabel, FieldMessage } from '../field/field.js'
import { NumberInput, type NumberInputProps } from './number-input.js'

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
})
