import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { type ComponentProps, useState } from 'react'
import { Field, FieldControl, FieldLabel } from '../field/field.js'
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

  it('names its list like its search, with no English word of its own', async () => {
    render(<Combobox aria-label="Arzt" options={options} placeholder="Auswählen" searchLabel="Ärzte suchen" searchPlaceholder="Name" />)
    await userEvent.click(screen.getByRole('combobox', { name: 'Arzt' }))
    expect(screen.getByRole('listbox')).toHaveAccessibleName('Ärzte suchen')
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

  it('words the empty list with labels.noResults and the text that was searched', async () => {
    render(<Combobox aria-label="Doctor" options={options} emptyText="No doctor found" labels={{ noResults: (query) => `Nothing for "${query}"` }} searchPlaceholder="Search" />)
    await userEvent.click(screen.getByRole('combobox', { name: 'Doctor' }))
    await userEvent.type(screen.getByPlaceholderText('Search'), ' zzz ')
    expect(screen.getByText('Nothing for "zzz"')).toBeInTheDocument()
    expect(screen.queryByText('No doctor found')).toBeNull()
  })

  it('keeps emptyText for a list that is empty before anything is searched', async () => {
    render(<Combobox aria-label="Doctor" options={[]} emptyText="No doctor found" labels={{ noResults: (query) => `Nothing for "${query}"` }} />)
    await userEvent.click(screen.getByRole('combobox', { name: 'Doctor' }))
    expect(screen.getByText('No doctor found')).toBeInTheDocument()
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

  it('opens with ArrowDown', async () => {
    const user = userEvent.setup()
    render(<Combobox aria-label="Doctor" options={options} searchPlaceholder="Search doctors" />)
    screen.getByRole('combobox', { name: 'Doctor' }).focus()
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('combobox', { name: 'Search doctors' })).toHaveFocus()
    await waitFor(() => expect(screen.getByRole('option', { selected: true })).toHaveTextContent('Dr. Lukas Becker'))
  })

  it('does not open with ArrowDown while loading', async () => {
    const user = userEvent.setup()
    render(<Combobox aria-label="Doctor" options={options} loading />)
    await user.tab()
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('combobox', { name: 'Doctor' })).toHaveAttribute('aria-expanded', 'false')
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

const rooms = [
  { value: 'r1', label: 'Room 1' },
  { value: 'r3', label: 'Room 3', description: 'Booked until 14:00', disabled: true },
  { value: 'r4', label: 'Room 4', description: 'Second floor' },
]

const announcedBy = (search: HTMLElement) => document.getElementById(search.getAttribute('aria-activedescendant') ?? '')

async function openRooms(props: Partial<ComponentProps<typeof Combobox>> = {}) {
  const user = userEvent.setup()
  const onValueChange = vi.fn()
  render(<Combobox aria-label="Room" options={rooms} searchPlaceholder="Search rooms" onValueChange={onValueChange} {...props} />)
  const trigger = screen.getByRole('combobox', { name: 'Room' })
  await user.click(trigger)
  return { user, onValueChange, trigger, search: screen.getByRole('combobox', { name: 'Search rooms' }) }
}

describe('Combobox option description and disabled', () => {
  it('shows the second line of an option', async () => {
    await openRooms()
    expect(screen.getByRole('option', { name: /Room 4/ })).toHaveTextContent('Second floor')
  })

  it('reaches a disabled option with the arrow keys, says it is disabled and shows the reason', async () => {
    const { user, search } = await openRooms()
    const disabled = screen.getByRole('option', { name: /Room 3/ })
    expect(disabled).toHaveAttribute('aria-disabled', 'true')
    expect(disabled).toHaveTextContent('Booked until 14:00')
    expect(screen.getByRole('option', { name: 'Room 1' })).toHaveAttribute('aria-disabled', 'false')
    await waitFor(() => expect(announcedBy(search)).toHaveTextContent('Room 1'))
    await user.keyboard('{ArrowDown}')
    await waitFor(() => expect(announcedBy(search)).toBe(disabled))
    expect(disabled).toHaveAttribute('aria-selected', 'true')
    await user.keyboard('{ArrowDown}')
    await waitFor(() => expect(announcedBy(search)).toHaveTextContent('Room 4'))
    await user.keyboard('{ArrowUp}')
    await waitFor(() => expect(announcedBy(search)).toBe(disabled))
    await user.keyboard('{Home}')
    await waitFor(() => expect(announcedBy(search)).toHaveTextContent('Room 1'))
    await user.keyboard('{End}')
    await waitFor(() => expect(announcedBy(search)).toHaveTextContent('Room 4'))
  })

  it('picks nothing on Enter or a press on a disabled option and stays open', async () => {
    const { user, onValueChange, search } = await openRooms()
    await user.keyboard('{ArrowDown}{Enter}')
    await user.click(screen.getByRole('option', { name: /Room 3/ }))
    expect(onValueChange).not.toHaveBeenCalled()
    expect(search).toHaveFocus()
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('highlights a disabled option that is the only match, so Enter does not take the typed text', async () => {
    const { user, search, onValueChange } = await openRooms({ creatable: true })
    // Arrowed first: a new search still starts at the best row.
    await user.keyboard('{ArrowDown}')
    await user.type(search, 'oom 3')
    await waitFor(() => expect(announcedBy(search)).toHaveTextContent('Booked until 14:00'))
    expect(screen.getByRole('option', { name: 'Use "oom 3"' })).toHaveAttribute('aria-selected', 'false')
    await user.keyboard('{Enter}')
    expect(onValueChange).not.toHaveBeenCalled()
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('highlights a disabled only match without free text too', async () => {
    const { user, search } = await openRooms()
    await user.type(search, 'Room 3')
    await waitFor(() => expect(announcedBy(search)).toHaveTextContent('Room 3'))
  })

  it('highlights the first match again after more typing, not the row arrowed to before', async () => {
    const { user, search } = await openRooms()
    await user.keyboard('{End}')
    await user.type(search, 'Room')
    await waitFor(() => expect(announcedBy(search)).toHaveTextContent('Room 1'))
  })

  it('follows the pointer', async () => {
    const { user, search } = await openRooms()
    await user.hover(screen.getByRole('option', { name: /Room 4/ }))
    await waitFor(() => expect(announcedBy(search)).toHaveTextContent('Room 4'))
  })

  it('names an option by its label, a space and its second line', async () => {
    await openRooms()
    expect(screen.getByRole('option', { name: 'Room 4 Second floor' })).toBeInTheDocument()
  })

  it('jumps between groups with Alt+arrow and leaves the keys of an input method alone', async () => {
    const grouped = [
      { value: 'a1', label: 'A1', group: 'A' },
      { value: 'a2', label: 'A2', group: 'A', disabled: true },
      { value: 'b1', label: 'B1', group: 'B' },
    ]
    const { search } = await openRooms({ options: grouped })
    const selected = () => screen.getByRole('option', { selected: true })
    await waitFor(() => expect(selected()).toHaveTextContent('A1'))
    fireEvent.keyDown(search, { key: 'ArrowDown', keyCode: 229 })
    expect(selected()).toHaveTextContent('A1')
    fireEvent.keyDown(search, { key: 'ArrowDown', altKey: true })
    await waitFor(() => expect(selected()).toHaveTextContent('B1'))
  })

  it('reaches a disabled option that is the only match', async () => {
    const { user, search } = await openRooms()
    await user.type(search, 'Room 3')
    await user.keyboard('{ArrowDown}')
    await waitFor(() => expect(announcedBy(search)).toHaveTextContent('Room 3'))
  })
})

describe('Combobox clear', () => {
  function Clearable(props: Partial<ComponentProps<typeof Combobox>> & { initial?: string; onValueChange?: (value: string) => void }) {
    const { initial = 'r1', onValueChange, ...rest } = props
    const [value, setValue] = useState(initial)
    return (
      <>
        <Combobox aria-label="Room" options={rooms} clearable placeholder="Choose" {...rest} value={value} onValueChange={(next) => { setValue(next); onValueChange?.(next) }} />
        <button type="button">After</button>
      </>
    )
  }
  const clear = () => screen.queryByRole('button', { name: 'Clear Room' })

  it('shows the ✕ only with clearable, a value, and an enabled, writable field', () => {
    const { rerender } = render(<Combobox aria-label="Room" options={rooms} value="r1" />)
    expect(clear()).toBeNull()
    rerender(<Combobox aria-label="Room" options={rooms} value="" clearable />)
    expect(clear()).toBeNull()
    rerender(<Combobox aria-label="Room" options={rooms} value="r1" clearable disabled />)
    expect(clear()).toBeNull()
    rerender(<Combobox aria-label="Room" options={rooms} value="r1" clearable aria-readonly />)
    expect(clear()).toBeNull()
    rerender(<Combobox aria-label="Room" options={rooms} value="r1" clearable loading />)
    expect(clear()).toBeNull()
    rerender(<Combobox aria-label="Room" options={rooms} value="r1" clearable />)
    expect(clear()).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Room' })).not.toContainElement(clear())
  })

  it('clears on a press and keeps focus on the trigger', async () => {
    const onValueChange = vi.fn()
    render(<Clearable onValueChange={onValueChange} labels={{ clear: 'Empty' }} />)
    await userEvent.click(screen.getByRole('button', { name: 'Empty Room' }))
    expect(onValueChange).toHaveBeenCalledWith('')
    const trigger = screen.getByRole('combobox', { name: 'Room' })
    expect(trigger).toHaveFocus()
    expect(trigger).toHaveTextContent('Choose')
    expect(screen.queryByRole('button', { name: 'Empty Room' })).toBeNull()
  })

  it.each(['{Delete}', '{Backspace}'])('clears with %s on the closed trigger', async (key) => {
    const onValueChange = vi.fn()
    render(<Clearable onValueChange={onValueChange} />)
    await userEvent.tab()
    await userEvent.keyboard(key)
    expect(onValueChange).toHaveBeenCalledWith('')
    expect(screen.getByRole('combobox', { name: 'Room' })).toHaveFocus()
  })

  it('leaves Delete alone without clearable', async () => {
    const onValueChange = vi.fn()
    render(<Combobox aria-label="Room" options={rooms} defaultValue="r1" onValueChange={onValueChange} />)
    await userEvent.tab()
    await userEvent.keyboard('{Delete}')
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('keeps the ✕ out of the tab order', async () => {
    render(<Clearable />)
    await userEvent.tab()
    await userEvent.tab()
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus()
  })

  it('names the ✕ after a field that is named by a Field label', () => {
    render(
      <Field>
        <FieldLabel>Meeting room</FieldLabel>
        <FieldControl>
          <Combobox options={rooms} defaultValue="r1" clearable labels={{ clear: 'Empty' }} />
        </FieldControl>
      </Field>,
    )
    expect(screen.getByRole('button', { name: 'Empty Meeting room' })).toBeInTheDocument()
  })

  it('keeps focus on the trigger when clearable is only set while there is a value', async () => {
    function Parent() {
      const [value, setValue] = useState('r1')
      return <Combobox aria-label="Room" options={rooms} value={value} onValueChange={setValue} clearable={value !== ''} />
    }
    render(<Parent />)
    await userEvent.tab()
    const trigger = screen.getByRole('combobox', { name: 'Room' })
    await userEvent.keyboard('{Delete}')
    expect(trigger).toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it.each(['w-40', 'flex-1', 'w-full'])('lets the wrapper follow %s on the trigger', (size) => {
    render(<Combobox aria-label="Room" options={rooms} defaultValue="r1" clearable className={size} />)
    const trigger = screen.getByRole('combobox', { name: 'Room' })
    expect(trigger).toHaveClass(size)
    expect(trigger.parentElement).toHaveClass('w-full', 'not-has-[>.w-full]:w-auto', 'has-[>.flex-1]:flex-1')
    // The ✕'s margins add up to no width, so the wrapper is as wide as the trigger.
    expect(screen.getByRole('button', { name: 'Clear Room' })).toHaveClass('-ms-14', 'me-8', 'size-6')
  })

  it('empties an uncontrolled field and its form value', async () => {
    const { container } = render(<Combobox aria-label="Room" name="room" options={rooms} defaultValue="r1" clearable />)
    await userEvent.click(screen.getByRole('button', { name: 'Clear Room' }))
    expect(container.querySelector('input[name="room"]')).toHaveValue('')
  })
})

describe('Combobox free text', () => {
  it('offers "Use" last, under the empty text when nothing matches', async () => {
    const { user, search } = await openRooms({ creatable: true, emptyText: 'No room' })
    await user.type(search, 'Attic')
    expect(screen.getByRole('status')).toHaveTextContent('No room')
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(['Use "Attic"'])
  })

  it('offers "Use" after partial matches, with the best match still first for Enter', async () => {
    const { user, search, onValueChange } = await openRooms({ creatable: true })
    await user.type(search, 'Room')
    const rows = screen.getAllByRole('option')
    expect(rows).toHaveLength(4)
    expect(rows.at(-1)).toHaveTextContent('Use "Room"')
    await user.keyboard('{Enter}')
    expect(onValueChange).toHaveBeenCalledWith('r1')
  })

  it('has no "Use" row on an exact label or value, or without creatable', async () => {
    const { user, search } = await openRooms({ creatable: true })
    await user.type(search, 'Room 1')
    expect(screen.queryByRole('option', { name: /^Use/ })).toBeNull()
    await user.clear(search)
    await user.type(search, 'r4')
    expect(screen.queryByRole('option', { name: /^Use/ })).toBeNull()
  })

  it('has no "Use" row on a label or value that differs only in case', async () => {
    const { user, search } = await openRooms({ creatable: true })
    await user.type(search, 'room 1')
    expect(screen.queryByRole('option', { name: /^Use/ })).toBeNull()
    await user.clear(search)
    await user.type(search, 'R4')
    expect(screen.queryByRole('option', { name: /^Use/ })).toBeNull()
  })

  it('gives the "Use" row a plus and a height that follows its text', async () => {
    const { user, search } = await openRooms({ creatable: true })
    await user.type(search, 'Attic')
    const use = screen.getByRole('option', { name: 'Use "Attic"' })
    expect(use.querySelector('svg.lucide-plus')).toHaveAttribute('aria-hidden', 'true')
    expect(use).toHaveClass('h-auto', 'py-1')
  })

  it('has no "Use" row without creatable', async () => {
    const { user, search } = await openRooms()
    await user.type(search, 'Attic')
    expect(screen.queryByRole('option')).toBeNull()
  })

  it('picks the typed text, closes and shows it in the field', async () => {
    const { user, search, onValueChange, trigger } = await openRooms({ creatable: true, labels: { useValue: (text) => `Add ${text}` } })
    await user.type(search, 'Attic')
    await user.click(screen.getByRole('option', { name: 'Add Attic' }))
    expect(onValueChange).toHaveBeenCalledWith('Attic')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(trigger).toHaveTextContent('Attic')
    expect(trigger).toHaveFocus()
    expect(trigger).not.toHaveAttribute('data-placeholder')
  })

  it('highlights a row when reopened on a free value', async () => {
    const { search } = await openRooms({ creatable: true, defaultValue: 'Attic' })
    await waitFor(() => expect(announcedBy(search)).toHaveTextContent('Room 1'))
  })
})

describe('Combobox with a server list', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  const suppliers = [
    { value: 'n', label: 'Nordwind GmbH' },
    { value: 'h', label: 'Hafen Logistik' },
  ]
  const found = [
    { value: 's', label: 'Webstuhl AG', description: 'Blocked: unpaid invoices', disabled: true },
    { value: 'w', label: 'Weber & Sohne' },
  ]

  const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))
  const search = () => screen.getByRole('combobox', { name: 'Search suppliers' })
  const type = (text: string) => fireEvent.change(search(), { target: { value: text } })
  const press = (key: string) => fireEvent.keyDown(search(), { key })
  const trigger = () => screen.getByRole('combobox', { name: 'Supplier' })
  const row = (name: RegExp) => screen.getByRole('option', { name })
  const highlighted = () => document.getElementById(search().getAttribute('aria-activedescendant') ?? '')?.textContent
  const status = () => screen.getByRole('status')

  function setup(initial: Partial<ComponentProps<typeof Combobox>> = {}) {
    const onQueryChange = vi.fn()
    const onValueChange = vi.fn()
    let props: ComponentProps<typeof Combobox> = {
      'aria-label': 'Supplier',
      searchPlaceholder: 'Search suppliers',
      options: suppliers,
      onQueryChange,
      onValueChange,
      ...initial,
    }
    const view = render(<Combobox {...props} />)
    const update = async (next: Partial<ComponentProps<typeof Combobox>>) => {
      props = { ...props, ...next }
      view.rerender(<Combobox {...props} />)
      await wait(0)
    }
    return { onQueryChange, onValueChange, update }
  }

  async function open(initial: Partial<ComponentProps<typeof Combobox>> = {}) {
    const context = setup(initial)
    fireEvent.click(trigger())
    await wait(0)
    return context
  }

  async function ask(text: string) {
    type(text)
    await wait(300)
  }

  it('opens with focus in the search and the rows the product passed, unfiltered', async () => {
    const { onQueryChange } = await open()
    expect(search()).toHaveFocus()
    expect(screen.getAllByRole('option')).toHaveLength(2)
    expect(highlighted()).toBe('Nordwind GmbH')
    expect(status()).toBeEmptyDOMElement()
    expect(onQueryChange).not.toHaveBeenCalled()
  })

  it('says to type when nothing is typed and there are no rows', async () => {
    await open({ options: [] })
    expect(status()).toHaveTextContent('Type to search')
  })

  it('greys the rows from the first changed keystroke, where Enter, arrows and a press pick nothing', async () => {
    const { onValueChange, onQueryChange } = await open()
    type('w')
    await wait(0)
    for (const option of screen.getAllByRole('option')) {
      expect(option).toHaveAttribute('aria-disabled', 'true')
      expect(option).toHaveAttribute('aria-selected', 'false')
      expect(option).toHaveClass('text-fg-muted')
    }
    expect(search()).not.toHaveAttribute('aria-activedescendant')
    press('ArrowDown')
    press('Enter')
    fireEvent.click(row(/Hafen/))
    await wait(0)
    expect(screen.getAllByRole('option', { selected: false })).toHaveLength(2)
    expect(onValueChange).not.toHaveBeenCalled()
    expect(trigger()).toHaveAttribute('aria-expanded', 'true')
    expect(onQueryChange).not.toHaveBeenCalled()
  })

  it('reports the trimmed text after 300ms without typing, and the timer starts again on more typing', async () => {
    const { onQueryChange } = await open()
    type('we')
    await wait(299)
    expect(onQueryChange).not.toHaveBeenCalled()
    type(' web ')
    await wait(299)
    expect(onQueryChange).not.toHaveBeenCalled()
    await wait(1)
    expect(onQueryChange.mock.calls).toEqual([['web']])
  })

  it('reports an emptied search at once and shows its rows again', async () => {
    const { onQueryChange } = await open()
    type('web')
    type('')
    expect(onQueryChange.mock.calls).toEqual([['']])
    await wait(1000)
    expect(onQueryChange.mock.calls).toEqual([['']])
    expect(row(/Hafen/)).toHaveAttribute('aria-disabled', 'false')
    expect(highlighted()).toBe('Nordwind GmbH')
  })

  it.each([
    ['Escape', () => press('Escape')],
    ['a pick', () => fireEvent.click(row(/Weber/))],
    ['a press outside', () => {
      fireEvent.pointerDown(document.body)
      fireEvent.click(document.body)
    }],
  ])('reports an empty query at once when %s closes the popup with text in the search', async (_, close) => {
    const { onQueryChange, update } = await open()
    await ask('web')
    await update({ options: found, resultsFor: 'web' })
    close()
    expect(trigger()).toHaveAttribute('aria-expanded', 'false')
    expect(onQueryChange.mock.calls).toEqual([['web'], ['']])
  })

  it('drops the waiting query when the popup closes', async () => {
    const { onQueryChange } = await open()
    type('web')
    press('Escape')
    await wait(1000)
    expect(onQueryChange.mock.calls).toEqual([['']])
  })

  it('highlights the first enabled row of the results and announces their count', async () => {
    const { onValueChange, update } = await open()
    await ask('web')
    await update({ options: found, resultsFor: 'web' })
    expect(highlighted()).toBe('Weber & Sohne')
    expect(status()).toHaveTextContent('2 results')
    expect(screen.getByText('2 results')).toHaveClass('sr-only')
    press('Enter')
    expect(onValueChange).toHaveBeenCalledWith('w')
    await wait(0)
    expect(trigger()).toHaveFocus()
  })

  it('announces one result in the singular', async () => {
    const { update } = await open()
    await ask('web')
    await update({ options: [found[1]!], resultsFor: 'web' })
    expect(status()).toHaveTextContent('1 result')
    expect(status()).not.toHaveTextContent('1 results')
  })

  it('keeps the rows stale when the answer to an old query arrives late', async () => {
    const { onValueChange, update } = await open()
    await ask('we')
    await ask('web')
    await update({ options: found, resultsFor: 'we' })
    expect(row(/Weber/)).toHaveAttribute('aria-disabled', 'true')
    press('Enter')
    expect(onValueChange).not.toHaveBeenCalled()
  })

  const old = [{ value: 'x', label: 'Wegmann KG' }]

  it('ignores the answer to an old query that lands after the right one', async () => {
    const { onValueChange, update } = await open({ creatable: true })
    await ask('we')
    await ask('web')
    await update({ options: found, resultsFor: 'web' })
    await update({ options: old, resultsFor: 'we' })
    await wait(1000)
    expect(screen.queryByRole('option', { name: /Wegmann/ })).toBeNull()
    expect(row(/Weber/)).toHaveAttribute('aria-disabled', 'false')
    expect(highlighted()).toBe('Weber & Sohne')
    expect(status()).toHaveTextContent('2 results')
    press('Enter')
    expect(onValueChange).toHaveBeenCalledWith('w')
  })

  it('is not left on "Searching…" when the answer for a closed search lands after the recent rows', async () => {
    const { update } = await open()
    await ask('web')
    press('Escape')
    await update({ options: suppliers, resultsFor: '' })
    await update({ options: found, resultsFor: 'web' })
    fireEvent.click(trigger())
    await wait(1000)
    expect(status()).not.toHaveTextContent('Searching')
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(['Nordwind GmbH', 'Hafen Logistik'])
    expect(row(/Hafen/)).toHaveAttribute('aria-disabled', 'false')
    press('Escape')
    fireEvent.click(trigger())
    await wait(1000)
    expect(status()).not.toHaveTextContent('Searching')
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(['Nordwind GmbH', 'Hafen Logistik'])
  })

  it('highlights the first match again after more typing, not the row arrowed to before', async () => {
    const { update } = await open()
    press('ArrowDown')
    expect(highlighted()).toBe('Hafen Logistik')
    await ask('ha')
    await update({ options: suppliers, resultsFor: 'ha' })
    expect(highlighted()).toBe('Nordwind GmbH')
  })

  it('highlights a disabled only result rather than the "Use" row', async () => {
    const { onValueChange, update } = await open({ creatable: true })
    await ask('webst')
    await update({ options: [found[0]!], resultsFor: 'webst' })
    expect(highlighted()).toContain('Webstuhl AG')
    press('Enter')
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('highlights the chosen row when reopened before the recent rows are back', async () => {
    const { update } = await open({ value: 'h' })
    await ask('web')
    await update({ options: found, resultsFor: 'web' })
    press('Escape')
    fireEvent.click(trigger())
    await wait(0)
    await update({ options: suppliers, resultsFor: '' })
    expect(highlighted()).toBe('Hafen Logistik')
  })

  it('shows the label of the picked row, also over valueLabel, once the row has left the options', async () => {
    const { update } = await open({ onValueChange: undefined, defaultValue: 'h', valueLabel: 'Kranich KG', name: 'supplier' })
    await ask('web')
    await update({ options: found, resultsFor: 'web' })
    fireEvent.click(row(/Weber/))
    await update({ options: suppliers, resultsFor: '' })
    expect(trigger()).toHaveTextContent('Weber & Sohne')
  })

  it('scrolls the list to its top when the search text changes', async () => {
    await open()
    const list = screen.getByRole('listbox')
    list.scrollTop = 40
    type('w')
    expect(list.scrollTop).toBe(0)
  })

  it('keeps focus in the search on a press on a stale row', async () => {
    await open()
    type('w')
    await wait(0)
    expect(fireEvent.mouseDown(row(/Hafen/))).toBe(false)
  })

  it('drops the waiting query when it is unmounted', async () => {
    const onQueryChange = vi.fn()
    const { unmount } = render(<Combobox aria-label="Supplier" searchPlaceholder="Search suppliers" options={[]} onQueryChange={onQueryChange} />)
    fireEvent.click(trigger())
    type('web')
    unmount()
    await wait(1000)
    expect(onQueryChange).not.toHaveBeenCalled()
  })

  it('does not report the same query twice when more is typed and taken back', async () => {
    const { onQueryChange } = await open()
    await ask('web')
    type('webx')
    await ask('web')
    expect(onQueryChange.mock.calls).toEqual([['web']])
  })

  it('does not pick a row with the repeat of a held Enter', async () => {
    const { onValueChange } = await open()
    fireEvent.keyDown(search(), { key: 'Enter', repeat: true })
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('says "No results" again for a second search with no match', async () => {
    const { update } = await open()
    await ask('zz')
    await update({ options: [], resultsFor: 'zz' })
    const first = screen.getByText('No results')
    await ask('zzz')
    await update({ options: [], resultsFor: 'zzz' })
    expect(screen.getByText('No results')).not.toBe(first)
  })

  it('prefers the label of a listed option over valueLabel', () => {
    setup({ value: 'h', valueLabel: 'Kranich KG' })
    expect(trigger()).toHaveTextContent('Hafen Logistik')
  })

  it('replaces the grey rows with "Searching…" only 300ms after the query was reported', async () => {
    const { update } = await open()
    await ask('web')
    await wait(299)
    expect(screen.getAllByRole('option')).toHaveLength(2)
    expect(status()).not.toHaveTextContent('Searching')
    await wait(1)
    expect(screen.queryByRole('option')).toBeNull()
    expect(status()).toHaveTextContent('Searching…')
    expect(status().querySelector('[data-slot=spinner]')).toHaveAttribute('data-shown')
    type('webe')
    await wait(0)
    expect(status()).not.toHaveTextContent('Searching')
    expect(screen.getAllByRole('option')).toHaveLength(2)
    await wait(300)
    await update({ options: found, resultsFor: 'webe' })
    expect(status()).not.toHaveTextContent('Searching')
    expect(highlighted()).toBe('Weber & Sohne')
  })

  it('shows the empty text for typed text with no results, grey once it is stale', async () => {
    const { update } = await open()
    await ask('zzz')
    await update({ options: [], resultsFor: 'zzz' })
    expect(status()).toHaveTextContent('No results')
    type('zzzz')
    expect(screen.getByText('No results')).toHaveClass('forced-colors:text-[GrayText]')
  })

  it('shows the failed row with Retry and no empty text, and Retry asks the product again', async () => {
    const onRetry = vi.fn()
    const { update } = await open({ options: [], onRetry })
    await ask('web')
    await update({ error: true })
    expect(status()).toHaveTextContent('Could not search.')
    expect(screen.queryByText('No results')).toBeNull()
    expect(screen.queryByText('Type to search')).toBeNull()
    await wait(1000)
    expect(status()).not.toHaveTextContent('Searching')
    const retry = screen.getByRole('button', { name: 'Retry' })
    retry.focus()
    fireEvent.click(retry)
    expect(onRetry).toHaveBeenCalledOnce()
    expect(search()).toHaveFocus()
    await update({ error: false })
    await wait(300)
    expect(status()).toHaveTextContent('Searching…')
  })

  it('hides the old rows of a failed search, and keeps the failure grey while more is typed', async () => {
    const { update } = await open({ onRetry: vi.fn() })
    await ask('web')
    await update({ error: true })
    expect(screen.queryByRole('option')).toBeNull()
    type('webe')
    expect(screen.getByText('Could not search.')).toHaveClass('forced-colors:text-[GrayText]')
    expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull()
  })

  it('reaches Retry with Tab from the search, and Enter on it retries', async () => {
    vi.useRealTimers()
    const user = userEvent.setup()
    const onRetry = vi.fn()
    render(<Combobox aria-label="Supplier" searchPlaceholder="Search suppliers" options={[]} onQueryChange={() => {}} error onRetry={onRetry} />)
    await user.click(trigger())
    await user.tab()
    expect(screen.getByRole('button', { name: 'Retry' })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(onRetry).toHaveBeenCalledOnce()
    expect(search()).toHaveFocus()
  })

  it('takes the new words from labels', async () => {
    const { update } = await open({
      options: [],
      onRetry: vi.fn(),
      labels: { typeToSearch: 'Tippen', searching: 'Suche', searchFailed: 'Fehler', retry: 'Nochmal', results: (count) => `${count} Treffer` },
    })
    expect(status()).toHaveTextContent('Tippen')
    await ask('web')
    await wait(300)
    expect(status()).toHaveTextContent('Suche')
    await update({ error: true })
    expect(status()).toHaveTextContent('Fehler')
    expect(screen.getByRole('button', { name: 'Nochmal' })).toBeInTheDocument()
    await update({ error: false, options: found, resultsFor: 'web' })
    expect(status()).toHaveTextContent('2 Treffer')
  })

  it('offers the typed text only once the rows answer it', async () => {
    const { onValueChange, update } = await open({ creatable: true })
    await ask('web')
    expect(screen.queryByRole('option', { name: 'Use "web"' })).toBeNull()
    await update({ options: [], resultsFor: 'web' })
    expect(highlighted()).toBe('Use "web"')
    press('Enter')
    expect(onValueChange).toHaveBeenCalledWith('web')
  })

  it('shows valueLabel for a value that is not among the options', () => {
    setup({ value: 'c_81f3', valueLabel: 'Kranich KG' })
    expect(trigger()).toHaveTextContent('Kranich KG')
  })

  it('filters on the page without onQueryChange', async () => {
    await open({ onQueryChange: undefined })
    type('hafen')
    await wait(0)
    expect(screen.getAllByRole('option')).toHaveLength(1)
    expect(row(/Hafen/)).toHaveAttribute('aria-disabled', 'false')
    expect(highlighted()).toBe('Hafen Logistik')
  })
})
