import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { OtpInput } from './otp-input.js'
import { Field, FieldControl, FieldLabel } from '../field/field.js'
import { DirectionProvider } from '../../lib/direction.js'

describe('OtpInput', () => {
  it('renders a labelled group of N boxes named by position', () => {
    render(<OtpInput aria-label="Code" length={4} />)
    expect(screen.getByRole('group', { name: 'Code' })).toBeInTheDocument()
    expect(screen.getAllByRole('textbox')).toHaveLength(4)
    expect(screen.getByLabelText('Digit 2 of 4')).toHaveAttribute('inputmode', 'numeric')
    expect(screen.getByLabelText('Digit 1 of 4')).toHaveAttribute('autocomplete', 'one-time-code')
    expect(screen.getByLabelText('Digit 2 of 4')).toHaveAttribute('autocomplete', 'off')
  })

  it('advances while typing and reports completion', async () => {
    const user = userEvent.setup()
    const onComplete = vi.fn()
    render(<OtpInput aria-label="Code" length={3} onComplete={onComplete} />)
    await user.click(screen.getByLabelText('Digit 1 of 3'))
    await user.keyboard('123')
    expect(screen.getByLabelText('Digit 3 of 3')).toHaveValue('3')
    expect(onComplete).toHaveBeenCalledExactlyOnceWith('123')
  })

  it('ignores non-digits', async () => {
    const user = userEvent.setup()
    render(<OtpInput aria-label="Code" length={3} />)
    await user.click(screen.getByLabelText('Digit 1 of 3'))
    await user.keyboard('a')
    expect(screen.getByLabelText('Digit 1 of 3')).toHaveValue('')
  })

  it('fills every box from a paste', async () => {
    const user = userEvent.setup()
    render(<OtpInput aria-label="Code" length={6} />)
    await user.click(screen.getByLabelText('Digit 1 of 6'))
    await user.paste('246-810')
    expect(screen.getAllByRole('textbox').map((box) => (box as HTMLInputElement).value).join('')).toBe('246810')
    expect(screen.getByLabelText('Digit 6 of 6')).toHaveFocus()
  })

  it('Backspace removes a digit and shifts the rest left; on an empty box it removes the previous one', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<OtpInput aria-label="Code" length={4} defaultValue="1234" onValueChange={onValueChange} />)
    await user.click(screen.getByLabelText('Digit 2 of 4'))
    await user.keyboard('{Backspace}')
    expect(onValueChange).toHaveBeenLastCalledWith('134')
    expect(screen.getByLabelText('Digit 2 of 4')).toHaveValue('3')
    await user.click(screen.getByLabelText('Digit 4 of 4'))
    await user.keyboard('{Backspace}')
    expect(onValueChange).toHaveBeenLastCalledWith('13')
    expect(screen.getByLabelText('Digit 3 of 4')).toHaveFocus()
  })

  it('Delete removes the current digit and shifts the rest left', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<OtpInput aria-label="Code" length={4} defaultValue="1234" onValueChange={onValueChange} />)
    await user.click(screen.getByLabelText('Digit 1 of 4'))
    await user.keyboard('{Delete}')
    expect(onValueChange).toHaveBeenLastCalledWith('234')
  })

  it('moves focus with arrows, Home and End', async () => {
    const user = userEvent.setup()
    render(<OtpInput aria-label="Code" length={4} defaultValue="1234" />)
    await user.click(screen.getByLabelText('Digit 3 of 4'))
    await user.keyboard('{ArrowRight}')
    expect(screen.getByLabelText('Digit 4 of 4')).toHaveFocus()
    await user.keyboard('{Home}')
    expect(screen.getByLabelText('Digit 1 of 4')).toHaveFocus()
    await user.keyboard('{End}')
    expect(screen.getByLabelText('Digit 4 of 4')).toHaveFocus()
    await user.keyboard('{ArrowLeft}')
    expect(screen.getByLabelText('Digit 3 of 4')).toHaveFocus()
  })

  it('one keystroke changes exactly one box, also when the caret is collapsed', () => {
    render(<OtpInput aria-label="Code" length={4} defaultValue="1234" />)
    fireEvent.input(screen.getByLabelText('Digit 2 of 4'), { target: { value: '29' }, inputType: 'insertText', data: '9' })
    expect(screen.getAllByRole('textbox').map((b) => (b as HTMLInputElement).value).join('')).toBe('1934')
  })

  it('typing in the last box replaces its digit', async () => {
    const user = userEvent.setup()
    render(<OtpInput aria-label="Code" length={3} defaultValue="123" />)
    await user.click(screen.getByLabelText('Digit 3 of 3'))
    await user.keyboard('9')
    expect(screen.getByLabelText('Digit 3 of 3')).toHaveValue('9')
  })

  it('a partial paste fills from the focused box, a full code from the first', async () => {
    const user = userEvent.setup()
    render(<OtpInput aria-label="Code" length={4} defaultValue="12" />)
    await user.click(screen.getByLabelText('Digit 3 of 4'))
    await user.paste('789')
    expect(screen.getAllByRole('textbox').map((b) => (b as HTMLInputElement).value).join('')).toBe('1278')
    await user.click(screen.getByLabelText('Digit 3 of 4'))
    await user.paste('5555')
    expect(screen.getAllByRole('textbox').map((b) => (b as HTMLInputElement).value).join('')).toBe('5555')
  })

  it('calls onComplete once per completion', async () => {
    const user = userEvent.setup()
    const onComplete = vi.fn()
    render(<OtpInput aria-label="Code" length={4} onComplete={onComplete} />)
    await user.click(screen.getByLabelText('Digit 1 of 4'))
    await user.paste('1234')
    await user.paste('1234')
    expect(onComplete).toHaveBeenCalledTimes(1)
    await user.click(screen.getByLabelText('Digit 2 of 4'))
    await user.keyboard('5')
    expect(onComplete).toHaveBeenLastCalledWith('1534')
  })

  it('focuses the first box when the group is focused', () => {
    render(<OtpInput aria-label="Code" length={3} defaultValue="12" />)
    screen.getByRole('group').focus()
    expect(screen.getByLabelText('Digit 1 of 3')).toHaveFocus()
  })

  it('puts aria-required and aria-describedby on each box', () => {
    render(<OtpInput aria-label="Code" length={2} aria-required aria-describedby="hint" />)
    for (const box of screen.getAllByRole('textbox')) {
      expect(box).toHaveAttribute('aria-required', 'true')
      expect(box).toHaveAttribute('aria-describedby', 'hint')
    }
  })

  it('works controlled', async () => {
    const user = userEvent.setup()
    function Harness() {
      const [code, setCode] = useState('12')
      return (
        <>
          <OtpInput aria-label="Code" length={4} value={code} onValueChange={setCode} />
          <output>{code}</output>
        </>
      )
    }
    render(<Harness />)
    expect(screen.getByLabelText('Digit 2 of 4')).toHaveValue('2')
    await user.click(screen.getByLabelText('Digit 3 of 4'))
    await user.keyboard('9')
    expect(screen.getByRole('status')).toHaveTextContent('129')
  })

  it('submits through a hidden input named by name', () => {
    render(<form aria-label="f"><OtpInput aria-label="Code" length={4} name="otp" defaultValue="12" /></form>)
    expect(new FormData(screen.getByRole('form')).get('otp')).toBe('12')
  })

  it('passes aria-invalid and disabled to every box', () => {
    render(<OtpInput aria-label="Code" length={3} aria-invalid disabled />)
    for (const box of screen.getAllByRole('textbox')) {
      expect(box).toBeInvalid()
      expect(box).toBeDisabled()
    }
  })

  it('keeps aria-invalid off the group, where ARIA does not allow it', () => {
    render(<OtpInput aria-label="Code" length={2} aria-invalid />)
    expect(screen.getByRole('group', { name: 'Code' })).not.toHaveAttribute('aria-invalid')
  })

  it('focuses the first box when its Field label is clicked', async () => {
    const user = userEvent.setup()
    render(<Field><FieldLabel>Confirmation code</FieldLabel><FieldControl><OtpInput length={3} /></FieldControl></Field>)
    await user.click(screen.getByText('Confirmation code'))
    expect(screen.getByLabelText('Digit 1 of 3')).toHaveFocus()
  })

  it('uses a custom digit label', () => {
    render(<OtpInput aria-label="Code" length={2} getDigitLabel={(i) => `Ziffer ${i + 1}`} />)
    expect(screen.getByLabelText('Ziffer 2')).toBeInTheDocument()
  })
})

describe('OtpInput in right-to-left', () => {
  it('keeps the boxes left to right, so → moves to the next box and ← to the previous', async () => {
    const user = userEvent.setup()
    render(
      <DirectionProvider dir="rtl">
        <div dir="rtl">
          <OtpInput aria-label="Code" length={4} defaultValue="1234" />
        </div>
      </DirectionProvider>,
    )
    expect(screen.getByRole('group', { name: 'Code' })).toHaveAttribute('dir', 'ltr')
    await user.click(screen.getByLabelText('Digit 2 of 4'))
    await user.keyboard('{ArrowRight}')
    expect(screen.getByLabelText('Digit 3 of 4')).toHaveFocus()
    await user.keyboard('{ArrowLeft}')
    expect(screen.getByLabelText('Digit 2 of 4')).toHaveFocus()
  })
})

describe('OtpInput loading', () => {
  it('marks the group busy and keeps the boxes focusable', async () => {
    render(<OtpInput aria-label="Code" length={4} loading />)
    expect(screen.getByRole('group', { name: 'Code' })).toHaveAttribute('aria-busy', 'true')
    await userEvent.click(screen.getByLabelText('Digit 1 of 4'))
    expect(screen.getByLabelText('Digit 1 of 4')).toHaveFocus()
  })
})
