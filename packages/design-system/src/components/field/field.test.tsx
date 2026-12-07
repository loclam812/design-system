import { render, screen } from '@testing-library/react'
import { Input } from '../input/input.js'
import { RadioGroup, RadioGroupItem } from '../radio-group/radio-group.js'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../select/select.js'
import { Slider } from '../slider/slider.js'
import { Field, FieldControl, FieldGroup, FieldLabel, FieldMessage } from './field.js'

function Example(props: Partial<React.ComponentProps<typeof Field>>) {
  return (
    <Field {...props}>
      <FieldLabel>Email</FieldLabel>
      <FieldControl><Input /></FieldControl>
      <FieldMessage />
    </Field>
  )
}

describe('Field', () => {
  it('links the label to the control', () => {
    render(<Example />)
    const input = screen.getByLabelText('Email')
    expect(screen.getByText('Email').closest('label')).toHaveAttribute('for', input.id)
  })

  it('points aria-describedby at the visible help message', () => {
    render(<Example help="We never share it." />)
    const input = screen.getByLabelText('Email')
    const message = screen.getByText('We never share it.')
    expect(input).toHaveAttribute('aria-describedby', message.closest('[data-slot="field-message"]')!.id)
    expect(input).not.toHaveAttribute('aria-invalid')
  })

  it('replaces the help text with the error in the same element', () => {
    const { rerender } = render(<Example help="We never share it." />)
    const slot = document.querySelector('[data-slot="field-message"]')!
    rerender(<Example help="We never share it." error="Enter a valid email." />)
    expect(document.querySelector('[data-slot="field-message"]')).toBe(slot)
    expect(slot).toHaveTextContent('Enter a valid email.')
    expect(screen.queryByText('We never share it.')).not.toBeInTheDocument()
    const input = screen.getByLabelText('Email')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAttribute('aria-describedby', slot.id)
  })

  it('keeps the slot in the DOM, collapsed and empty, with no aria-describedby when there is no message', () => {
    render(<Example />)
    const slot = document.querySelector('[data-slot="field-message"]')!
    expect(slot).toHaveAttribute('data-state', 'closed')
    expect(slot).toHaveTextContent('')
    expect(slot).toHaveClass('grid-rows-[0fr]', '-mt-1.5', 'opacity-0')
    expect(screen.getByLabelText('Email')).not.toHaveAttribute('aria-describedby')
  })

  it('opens the slot when a help or error message appears', () => {
    const { rerender } = render(<Example />)
    const slot = document.querySelector('[data-slot="field-message"]')!
    rerender(<Example help="We never share it." />)
    expect(slot).toHaveAttribute('data-state', 'open')
    expect(slot).toHaveClass('grid-rows-[1fr]', 'opacity-100')
    rerender(<Example error="Enter a valid email." />)
    expect(slot).toHaveAttribute('data-state', 'open')
    rerender(<Example />)
    expect(slot).toHaveAttribute('data-state', 'closed')
  })

  it('animates the slot and turns the motion off for reduced motion', () => {
    render(<Example />)
    const slot = document.querySelector('[data-slot="field-message"]')!
    expect(slot).toHaveClass('duration-(--duration-200)', 'motion-reduce:transition-none')
    expect(slot.firstElementChild).toHaveClass('min-h-0', 'overflow-hidden')
  })

  it('passes required and disabled to the control', () => {
    render(<Example required disabled />)
    const input = screen.getByLabelText(/Email/)
    expect(input).toHaveAttribute('aria-required', 'true')
    expect(input).toBeDisabled()
    expect(screen.getByText('*')).toHaveAttribute('aria-hidden', 'true')
  })

  it('gives each field its own ids', () => {
    render(<><Example /><Example /></>)
    const [a, b] = screen.getAllByRole('textbox') as [HTMLElement, HTMLElement]
    expect(a.id).not.toBe(b.id)
  })
})

describe('FieldGroup', () => {
  it('renders the group as a grid', () => {
    render(<FieldGroup data-testid="g"><Example /></FieldGroup>)
    expect(screen.getByTestId('g')).toHaveAttribute('data-orientation', 'horizontal')
  })
})

describe('Field spacing contract', () => {
  it('keeps 6px inside a field and 16px between fields', () => {
    render(<FieldGroup data-testid="g"><Example /></FieldGroup>)
    expect(screen.getByTestId('g')).toHaveClass('gap-x-4', 'gap-y-4')
    const field = document.querySelector('[data-slot="field"]')
    expect(field).toHaveClass('flex', 'flex-col', 'gap-1.5')
    expect(field).not.toHaveClass('pb-2')
  })

  it('caps the vertical layout at 420px', () => {
    render(<FieldGroup data-testid="g" orientation="vertical" />)
    expect(screen.getByTestId('g')).toHaveClass('max-w-[420px]', 'grid-cols-1')
  })
})

describe('FieldControl on a non-input control', () => {
  it('wires a button trigger', () => {
    render(
      <Field required error="Choose a type.">
        <FieldLabel>Type</FieldLabel>
        <FieldControl><button type="button" role="combobox" aria-expanded="false" /></FieldControl>
        <FieldMessage />
      </Field>,
    )
    const trigger = screen.getByRole('combobox', { name: /Type/ })
    expect(trigger.id).not.toBe('')
    expect(trigger).toHaveAttribute('aria-describedby', document.querySelector('[data-slot="field-message"]')!.id)
    expect(trigger).toHaveAttribute('aria-invalid', 'true')
    expect(trigger).toHaveAttribute('aria-required', 'true')
    expect(trigger).not.toHaveAttribute('required')
  })
})

describe('FieldControl naming a control that a <label for> cannot reach', () => {
  it('names a role-based control through aria-labelledby', () => {
    render(
      <Field>
        <FieldLabel>Visit type</FieldLabel>
        <FieldControl><div role="radiogroup" /></FieldControl>
      </Field>,
    )
    expect(screen.getByRole('radiogroup', { name: 'Visit type' })).toBeInTheDocument()
  })

  it('adds no aria-labelledby when the Field has no FieldLabel', () => {
    render(
      <Field>
        <FieldControl><input type="checkbox" aria-label="I agree" /></FieldControl>
      </Field>,
    )
    const box = screen.getByRole('checkbox', { name: 'I agree' })
    expect(box).not.toHaveAttribute('aria-labelledby')
  })
})

describe('FieldControl with library controls', () => {
  beforeAll(() => {
    globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} } as unknown as typeof ResizeObserver
  })

  it('names the slider thumb from the FieldLabel', () => {
    render(
      <Field>
        <FieldLabel>Duration</FieldLabel>
        <FieldControl><Slider defaultValue={[30]} min={10} max={90} /></FieldControl>
      </Field>,
    )
    expect(screen.getByRole('slider', { name: 'Duration' })).toBeInTheDocument()
  })

  it('names the radio group from the FieldLabel', () => {
    render(
      <Field>
        <FieldLabel>Visit type</FieldLabel>
        <FieldControl>
          <RadioGroup defaultValue="clinic"><RadioGroupItem value="clinic" aria-label="In clinic" /></RadioGroup>
        </FieldControl>
      </Field>,
    )
    expect(screen.getByRole('radiogroup', { name: 'Visit type' })).toBeInTheDocument()
  })
})

describe('FieldControl around a Select trigger', () => {
  it('names and marks the trigger when FieldControl wraps SelectTrigger', () => {
    render(
      <Field required error="Choose a doctor.">
        <FieldLabel>Doctor</FieldLabel>
        <Select>
          <FieldControl>
            <SelectTrigger><SelectValue placeholder="Choose a doctor" /></SelectTrigger>
          </FieldControl>
          <SelectContent><SelectItem value="becker">Dr. Becker</SelectItem></SelectContent>
        </Select>
        <FieldMessage />
      </Field>,
    )
    const trigger = screen.getByRole('combobox', { name: 'Doctor' })
    expect(trigger).toHaveAttribute('aria-invalid', 'true')
    expect(trigger).toHaveAttribute('aria-required', 'true')
    expect(trigger).toHaveAccessibleDescription('Choose a doctor.')
  })

  it('shows a warning or a success in the message slot, in its tone, without marking the field invalid', () => {
    const { rerender } = render(<Example warning="This address bounced last month." />)
    const message = document.querySelector('[data-slot=field-message]')!
    expect(message).toHaveAttribute('data-tone', 'warning')
    expect(message).toHaveTextContent('This address bounced last month.')
    expect(screen.getByRole('textbox', { name: 'Email' })).not.toHaveAttribute('aria-invalid')
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAccessibleDescription('This address bounced last month.')
    rerender(<Example success="Address verified." />)
    expect(message).toHaveAttribute('data-tone', 'success')
    expect(message).toHaveTextContent('Address verified.')
  })

  it('shows a validating state while an async check runs, and marks the control busy', () => {
    render(<Example validating help="We send a code to this address." />)
    expect(document.querySelector('[data-slot=field-message]')).toHaveTextContent('Checking…')
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAttribute('aria-busy', 'true')
  })

  it('lets an error win over warning, success, validating and help', () => {
    render(<Example error="Enter a valid email." warning="Bounced before." success="Verified." validating help="Help" />)
    const message = document.querySelector('[data-slot=field-message]')!
    expect(message).toHaveAttribute('data-tone', 'error')
    expect(message).toHaveTextContent(/^Enter a valid email\.$/)
  })
})

describe('Field announcements', () => {
  it('keeps the message slot as a polite live region, so a message that appears is announced', () => {
    const { rerender } = render(<Example />)
    const message = document.querySelector('[data-slot=field-message]')!
    expect(message).toHaveAttribute('aria-live', 'polite')
    rerender(<Example error="Enter a valid email." />)
    expect(message).toHaveAttribute('aria-live', 'polite')
    expect(message).toHaveTextContent('Enter a valid email.')
  })
})
