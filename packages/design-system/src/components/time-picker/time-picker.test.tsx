import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Field, FieldControl, FieldLabel, FieldMessage } from '../field/field.js'
import { TimePicker, timeSlots } from './time-picker.js'
import { DirectionProvider } from '../../lib/direction.js'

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

describe('timeSlots', () => {
  it('lists slots from start up to and including end', () => {
    expect(timeSlots('09:00', '10:00', 15)).toEqual(['09:00', '09:15', '09:30', '09:45', '10:00'])
  })

  it('pads hours and drops a last slot that would pass end', () => {
    expect(timeSlots('08:30', '09:50', 30)).toEqual(['08:30', '09:00', '09:30'])
  })

  it('throws a RangeError for a non-positive step or start after end', () => {
    expect(() => timeSlots('09:00', '10:00', 0)).toThrow(RangeError)
    expect(() => timeSlots('09:00', '10:00', -15)).toThrow(RangeError)
    expect(() => timeSlots('10:00', '09:00', 15)).toThrow(RangeError)
  })
})

describe('TimePicker', () => {
  it.each([[''], [null]])('shows the placeholder when the value is %j', (value) => {
    render(<TimePicker aria-label="Time" slots={['09:00', '09:30']} value={value} onValueChange={() => {}} placeholder="Pick a time" />)
    expect(screen.getByRole('combobox', { name: 'Time' })).toHaveTextContent('Pick a time')
  })

  function setup(onValueChange = vi.fn()) {
    render(
      <TimePicker
        aria-label="Time"
        slots={['09:00', '09:15', '09:30']}
        disabledSlots={['09:15']}
        placeholder="Pick a time"
        onValueChange={onValueChange}
      />,
    )
    return onValueChange
  }

  it('shows the placeholder, then the slot grid when opened', async () => {
    setup()
    await userEvent.click(screen.getByRole('combobox', { name: 'Time' }))
    expect(screen.getByRole('listbox')).toBeInTheDocument()
    expect(screen.getAllByRole('option')).toHaveLength(3)
  })

  it('selects an enabled slot and closes', async () => {
    const onValueChange = setup()
    await userEvent.click(screen.getByRole('combobox', { name: 'Time' }))
    await userEvent.click(screen.getByRole('option', { name: '09:30' }))
    expect(onValueChange).toHaveBeenCalledWith('09:30')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('does not select a booked slot', async () => {
    const onValueChange = setup()
    await userEvent.click(screen.getByRole('combobox', { name: 'Time' }))
    const booked = screen.getByRole('option', { name: '09:15 booked' })
    expect(booked).toBeDisabled()
    expect(booked).toHaveAttribute('title', expect.stringMatching(/booked/i))
    await userEvent.click(booked)
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('moves between free slots with the arrow keys and skips booked ones', async () => {
    const onValueChange = setup()
    await userEvent.click(screen.getByRole('combobox', { name: 'Time' }))
    expect(screen.getByRole('option', { name: '09:00' })).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByRole('option', { name: '09:30' })).toHaveFocus()
    await userEvent.keyboard('{ArrowLeft}')
    expect(screen.getByRole('option', { name: '09:00' })).toHaveFocus()
    await userEvent.keyboard('{End}')
    expect(screen.getByRole('option', { name: '09:30' })).toHaveFocus()
    await userEvent.keyboard('{Home}')
    expect(screen.getByRole('option', { name: '09:00' })).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}{Enter}')
    expect(onValueChange).toHaveBeenCalledWith('09:30')
  })

  it('moves a row with up and down in the 4-column grid', async () => {
    render(<TimePicker aria-label="Time" slots={timeSlots('09:00', '10:45', 15)} />)
    await userEvent.click(screen.getByRole('combobox', { name: 'Time' }))
    await userEvent.keyboard('{ArrowDown}')
    expect(screen.getByRole('option', { name: '10:00' })).toHaveFocus()
    await userEvent.keyboard('{ArrowUp}')
    expect(screen.getByRole('option', { name: '09:00' })).toHaveFocus()
  })

  it('moves a row by the number of columns the grid shows', async () => {
    render(<TimePicker aria-label="Time" slots={timeSlots('09:00', '10:45', 15)} />)
    await userEvent.click(screen.getByRole('combobox', { name: 'Time' }))
    screen.getByRole('listbox').style.gridTemplateColumns = '61px 61px'
    await userEvent.keyboard('{ArrowDown}')
    expect(screen.getByRole('option', { name: '09:30' })).toHaveFocus()
  })

  it('matches the trigger width and drops to two columns when narrow', async () => {
    render(<TimePicker aria-label="Time" slots={timeSlots('09:00', '10:45', 15)} />)
    await userEvent.click(screen.getByRole('combobox', { name: 'Time' }))
    expect(screen.getByRole('dialog')).toHaveClass('w-(--radix-popover-trigger-width)', '@container')
    expect(screen.getByRole('listbox')).toHaveClass('grid-cols-2', '@min-[13rem]:grid-cols-4')
  })

  it('wires up inside Field and shows the value in the combobox', () => {
    render(
      <Field error="Pick a time" required>
        <FieldLabel>Time</FieldLabel>
        <FieldControl>
          <TimePicker slots={['09:00']} value="09:00" />
        </FieldControl>
        <FieldMessage />
      </Field>,
    )
    const trigger = screen.getByRole('combobox', { name: /Time/ })
    expect(trigger).toHaveTextContent('09:00')
    expect(trigger).toHaveAttribute('id')
    expect(trigger).toHaveAttribute('aria-describedby')
    expect(trigger).toHaveAttribute('aria-invalid', 'true')
    expect(trigger).toHaveAttribute('aria-required', 'true')
  })

  it('uncontrolled: shows defaultValue, updates on pick and submits HH:mm', async () => {
    const { container } = render(
      <TimePicker aria-label="Time" name="slot" slots={['09:00', '09:15', '09:30']} defaultValue="09:00" />,
    )
    const trigger = screen.getByRole('combobox', { name: 'Time' })
    expect(trigger).toHaveTextContent('09:00')
    expect(container.querySelector('input[name="slot"]')).toHaveValue('09:00')
    await userEvent.click(trigger)
    await userEvent.click(screen.getByRole('option', { name: '09:30' }))
    expect(trigger).toHaveTextContent('09:30')
    expect(container.querySelector('input[name="slot"]')).toHaveValue('09:30')
  })

  it('renders no hidden input without name and an empty one without a value', () => {
    const { container, rerender } = render(<TimePicker aria-label="Time" slots={['09:00']} />)
    expect(container.querySelector('input')).toBeNull()
    rerender(<TimePicker aria-label="Time" name="slot" slots={['09:00']} />)
    expect(container.querySelector('input[name="slot"]')).toHaveValue('')
  })

  it('controlled: does not follow internal picks', async () => {
    render(<TimePicker aria-label="Time" slots={['09:00', '09:30']} value="09:00" onValueChange={vi.fn()} />)
    const trigger = screen.getByRole('combobox', { name: 'Time' })
    await userEvent.click(trigger)
    await userEvent.click(screen.getByRole('option', { name: '09:30' }))
    expect(trigger).toHaveTextContent('09:00')
  })

  it('stays uncontrolled when a wrapper forwards value={undefined}; null is controlled and empty', async () => {
    const { container, rerender } = render(
      <TimePicker aria-label="Time" name="slot" slots={['09:00', '09:30']} value={undefined} defaultValue="09:00" />,
    )
    const trigger = screen.getByRole('combobox', { name: 'Time' })
    await userEvent.click(trigger)
    await userEvent.click(screen.getByRole('option', { name: '09:30' }))
    expect(container.querySelector('input[name="slot"]')).toHaveValue('09:30')
    rerender(<TimePicker aria-label="Time" name="slot" slots={['09:00', '09:30']} value={null} />)
    expect(trigger).toHaveTextContent('Pick a time')
    expect(container.querySelector('input[name="slot"]')).toHaveValue('')
  })
})

describe('TimePicker in right-to-left', () => {
  it('moves to the next free slot with ← and back with →', async () => {
    render(
      <DirectionProvider dir="rtl">
        <div dir="rtl">
          <TimePicker aria-label="Time" slots={['09:00', '09:15', '09:30']} disabledSlots={['09:15']} />
        </div>
      </DirectionProvider>,
    )
    await userEvent.click(screen.getByRole('combobox', { name: 'Time' }))
    await userEvent.keyboard('{ArrowLeft}')
    expect(screen.getByRole('option', { name: '09:30' })).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByRole('option', { name: '09:00' })).toHaveFocus()
  })
})

describe('TimePicker focus', () => {
  it('puts focus on the first free slot on open, names the list, and Escape returns focus to the trigger', async () => {
    render(<TimePicker aria-label="Time" slots={['09:00', '09:15', '09:30']} disabledSlots={['09:00']} />)
    const trigger = screen.getByRole('combobox', { name: 'Time' })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('listbox', { name: 'Time slots' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: '09:15' })).toHaveFocus()
    expect(screen.getByRole('option', { name: '09:00 booked' })).toBeDisabled()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })
})

describe('TimePicker popup name', () => {
  async function open(picker: React.ReactElement) {
    render(picker)
    await userEvent.setup().click(screen.getByRole('combobox'))
  }

  it('is "Time" for a picker with no label of its own', async () => {
    await open(<TimePicker slots={['09:00']} />)
    expect(screen.getByRole('dialog', { name: 'Time' })).toBeInTheDocument()
  })

  it('comes from labels.popup', async () => {
    await open(<TimePicker slots={['09:00']} labels={{ popup: 'Uhrzeit' }} />)
    expect(screen.getByRole('dialog', { name: 'Uhrzeit' })).toBeInTheDocument()
  })

  it('is the aria-label of the trigger', async () => {
    await open(<TimePicker slots={['09:00']} aria-label="Visit time" />)
    expect(screen.getByRole('dialog', { name: 'Visit time' })).toBeInTheDocument()
  })

  it('is the Field label', async () => {
    await open(
      <Field>
        <FieldLabel>Visit time</FieldLabel>
        <FieldControl>
          <TimePicker slots={['09:00']} />
        </FieldControl>
      </Field>,
    )
    expect(screen.getByRole('dialog', { name: 'Visit time' })).toBeInTheDocument()
  })
})
