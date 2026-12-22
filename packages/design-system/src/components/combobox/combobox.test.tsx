import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { Combobox } from './combobox.js'

const openRingWhenNothingInsideIsFocused = '[:where(body:not(:has([data-slot=popover-content]_:focus-visible)))_&]:data-[state=open]:ring-2'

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

const options = [
  { value: 'becker', label: 'Dr. Lukas Becker', group: 'Internal medicine' },
  { value: 'nguyen', label: 'Dr. Linh Nguyen', group: 'Internal medicine' },
  { value: 'klein', label: 'Dr. Sarah Klein', group: 'Cardiology' },
]

describe('Combobox', () => {
  it('filters by typed text and reports the chosen option value', async () => {
    const onValueChange = vi.fn()
    render(<Combobox aria-label="Doctor" options={options} onValueChange={onValueChange} placeholder="Choose" searchPlaceholder="Search" />)
    await userEvent.click(screen.getByRole('combobox', { name: 'Doctor' }))
    await userEvent.type(screen.getByPlaceholderText('Search'), 'klein')
    expect(screen.queryByText('Dr. Lukas Becker')).not.toBeInTheDocument()
    await userEvent.click(screen.getByText('Dr. Sarah Klein'))
    expect(onValueChange).toHaveBeenCalledWith('klein')
  })

  it('points assistive tech at the highlighted option: on open, after typing, after moving, and at none when nothing matches', async () => {
    render(<Combobox aria-label="Doctor" options={options} placeholder="Choose" searchPlaceholder="Search" />)
    await userEvent.click(screen.getByRole('combobox', { name: 'Doctor' }))
    const search = screen.getByPlaceholderText('Search')
    const announced = () => document.getElementById(search.getAttribute('aria-activedescendant') ?? '')?.textContent
    await waitFor(() => expect(announced()).toBe('Dr. Lukas Becker'))
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    await waitFor(() => expect(announced()).toBe('Dr. Sarah Klein'))
    await userEvent.type(search, 'nguyen')
    await waitFor(() => expect(announced()).toBe('Dr. Linh Nguyen'))
    await userEvent.type(search, 'zzz')
    await waitFor(() => expect(search).not.toHaveAttribute('aria-activedescendant'))
    await userEvent.clear(search)
    await waitFor(() => expect(announced()).toBe(screen.getByRole('option', { selected: true }).textContent))
  })

  it('shows the empty text when nothing matches', async () => {
    render(<Combobox aria-label="Doctor" options={options} emptyText="No doctor found" searchPlaceholder="Search" />)
    await userEvent.click(screen.getByRole('combobox', { name: 'Doctor' }))
    await userEvent.type(screen.getByPlaceholderText('Search'), 'zzz')
    expect(screen.getByText('No doctor found')).toBeInTheDocument()
  })

  it('names the popover dialog after the search label', async () => {
    render(<Combobox aria-label="Doctor" options={options} searchPlaceholder="Search doctors" />)
    await userEvent.click(screen.getByRole('combobox', { name: 'Doctor' }))
    expect(screen.getByRole('dialog', { name: 'Search doctors' })).toBeInTheDocument()
  })

  it('announces the empty text through a status region that was already mounted', async () => {
    render(<Combobox aria-label="Doctor" options={options} emptyText="No doctor found" searchPlaceholder="Search" />)
    await userEvent.click(screen.getByRole('combobox', { name: 'Doctor' }))
    const status = screen.getByRole('status')
    expect(status).toBeEmptyDOMElement()
    await userEvent.type(screen.getByPlaceholderText('Search'), 'zzz')
    expect(status).toHaveTextContent('No doctor found')
  })

  it('shows the label of the selected value on the trigger', () => {
    render(<Combobox aria-label="Doctor" options={options} value="nguyen" />)
    expect(screen.getByRole('combobox', { name: 'Doctor' })).toHaveTextContent('Dr. Linh Nguyen')
  })

  it('keeps options with the same label separate for keyboard users', async () => {
    const onValueChange = vi.fn()
    const twins = [
      { value: 't1', label: 'Dr. Minh Tran' },
      { value: 't2', label: 'Dr. Minh Tran' },
    ]
    render(<Combobox aria-label="Doctor" options={twins} onValueChange={onValueChange} />)
    await userEvent.click(screen.getByRole('combobox', { name: 'Doctor' }))
    await userEvent.keyboard('{ArrowDown}{Enter}')
    expect(onValueChange).toHaveBeenCalledWith('t2')
  })

  it('finds options by group name', async () => {
    render(<Combobox aria-label="Doctor" options={options} searchPlaceholder="Search" />)
    await userEvent.click(screen.getByRole('combobox', { name: 'Doctor' }))
    await userEvent.type(screen.getByPlaceholderText('Search'), 'cardio')
    expect(screen.getByText('Dr. Sarah Klein')).toBeInTheDocument()
    expect(screen.queryByText('Dr. Lukas Becker')).not.toBeInTheDocument()
  })

  it('picks with ArrowDown and Enter and returns focus to the trigger', async () => {
    const onValueChange = vi.fn()
    render(<Combobox aria-label="Doctor" options={options} onValueChange={onValueChange} />)
    const trigger = screen.getByRole('combobox', { name: 'Doctor' })
    await userEvent.click(trigger)
    await userEvent.keyboard('{ArrowDown}{Enter}')
    expect(onValueChange).toHaveBeenCalledWith('nguyen')
    expect(trigger).toHaveFocus()
  })

  it('shows the placeholder when a parent resets its value to undefined after a pick', async () => {
    const user = userEvent.setup()
    function Parent() {
      const [value, setValue] = useState<string>()
      return (
        <>
          <Combobox aria-label="Doctor" placeholder="Choose" options={options} value={value} onValueChange={setValue} />
          <button type="button" onClick={() => setValue(undefined)}>Reset</button>
        </>
      )
    }
    render(<Parent />)
    await user.click(screen.getByRole('combobox', { name: 'Doctor' }))
    await user.click(screen.getAllByRole('option')[0]!)
    expect(screen.getByRole('combobox', { name: 'Doctor' })).not.toHaveTextContent('Choose')
    await user.click(screen.getByRole('button', { name: 'Reset' }))
    expect(screen.getByRole('combobox', { name: 'Doctor' })).toHaveTextContent('Choose')
  })

  it('works uncontrolled with defaultValue and shows the picked label', async () => {
    render(<Combobox aria-label="Doctor" options={options} defaultValue="becker" />)
    const trigger = screen.getByRole('combobox', { name: 'Doctor' })
    expect(trigger).toHaveTextContent('Dr. Lukas Becker')
    await userEvent.click(trigger)
    await userEvent.click(screen.getByText('Dr. Sarah Klein'))
    expect(trigger).toHaveTextContent('Dr. Sarah Klein')
  })

  it('names the search input and passes aria-required to the trigger', async () => {
    render(<Combobox aria-label="Doctor" aria-required="true" options={options} searchPlaceholder="Search doctors" />)
    const trigger = screen.getByRole('combobox', { name: 'Doctor' })
    expect(trigger).toHaveAttribute('aria-required', 'true')
    await userEvent.click(trigger)
    expect(screen.getByRole('combobox', { name: 'Search doctors' })).toBeInTheDocument()
  })

  it('submits the value through a hidden input when name is set', () => {
    const { container } = render(<Combobox aria-label="Doctor" name="doctor" options={options} defaultValue="klein" />)
    expect(container.querySelector('input[type="hidden"][name="doctor"]')).toHaveValue('klein')
  })

  it('keeps the focus look on its trigger while open, until a part inside the popup shows focus', async () => {
    const user = userEvent.setup()
    render(<Combobox aria-label="Doctor" options={options} searchPlaceholder="Search" />)
    const trigger = screen.getByRole('combobox', { name: 'Doctor' })
    await user.click(trigger)
    expect(trigger).toHaveAttribute('data-state', 'open')
    expect(trigger).toHaveClass('data-[state=open]:border-primary')
    expect(trigger.className).toContain(openRingWhenNothingInsideIsFocused)
  })

  it('leaves its value out of the form when disabled', () => {
    const { container } = render(
      <form>
        <Combobox aria-label="Clinic" name="clinic" options={options} defaultValue="becker" disabled />
        <Combobox aria-label="Doctor" name="doctor" options={options} defaultValue="klein" disabled={false} />
      </form>,
    )
    const data = new FormData(container.querySelector('form')!)
    expect(data.has('clinic')).toBe(false)
    expect(data.get('doctor')).toBe('klein')
  })
})

describe('Combobox accessibility', () => {
  it('opens with Enter, focuses the search, closes with Escape and returns focus to the trigger', async () => {
    const user = userEvent.setup()
    render(<Combobox aria-label="Doctor" options={options} searchPlaceholder="Search doctors" />)
    const trigger = screen.getByRole('combobox', { name: 'Doctor' })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    trigger.focus()
    await user.keyboard('{Enter}')
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('combobox', { name: 'Search doctors' })).toHaveFocus()
    expect(screen.getAllByRole('option')).toHaveLength(3)
    await user.keyboard('{Escape}')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).toHaveFocus()
  })

  it('opens with Space', async () => {
    const user = userEvent.setup()
    render(<Combobox aria-label="Doctor" options={options} searchPlaceholder="Search doctors" />)
    screen.getByRole('combobox', { name: 'Doctor' }).focus()
    await user.keyboard(' ')
    expect(screen.getByRole('combobox', { name: 'Search doctors' })).toHaveFocus()
  })

  it('keeps focus on the trigger while loading, marks it busy and does not open', async () => {
    const user = userEvent.setup()
    render(<Combobox aria-label="Doctor" options={options} loading />)
    const trigger = screen.getByRole('combobox', { name: 'Doctor' })
    expect(trigger).toHaveAttribute('aria-busy', 'true')
    expect(trigger).toHaveAttribute('aria-disabled', 'true')
    await user.tab()
    expect(trigger).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })
})
