import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { type ComponentProps, useState } from 'react'
import { Field, FieldControl, FieldLabel, FieldMessage } from '../field/field.js'
import { MultiSelect, type MultiSelectOption } from './multi-select.js'

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn()
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
})

const regions: MultiSelectOption[] = [
  { value: 'by', label: 'Bavaria' },
  { value: 'be', label: 'Berlin' },
  { value: 'sn', label: 'Saxony' },
  { value: 'st', label: 'Saxony-Anhalt' },
  { value: 'he', label: 'Hesse' },
]

function Regions(props: Partial<Parameters<typeof MultiSelect>[0]> & { initial?: string[] }) {
  const { initial = [], ...rest } = props
  const [value, setValue] = useState<string[]>(initial)
  return <MultiSelect aria-label="Regions" placeholder="Choose regions" options={regions} value={value} onValueChange={setValue} {...rest} />
}

describe('MultiSelect', () => {
  it('stays open while picking, clears the search after each pick, and shows picks as chips', async () => {
    const user = userEvent.setup()
    render(<Regions />)
    await user.click(screen.getByRole('combobox', { name: /Regions/ }))
    await user.type(screen.getByRole('combobox', { name: 'Search' }), 'sax')
    await user.click(screen.getByRole('option', { name: /^Saxony(,|$)/ }))
    expect(screen.getByRole('combobox', { name: 'Search' })).toHaveValue('')
    await user.click(screen.getByRole('option', { name: /^Berlin/ }))
    expect(screen.getByRole('option', { name: 'Berlin, selected' })).toHaveAttribute('data-picked', 'true')
    expect(screen.getByText('2 selected')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    const trigger = screen.getByRole('combobox', { name: /Regions/ })
    expect(within(trigger).getByText('Saxony')).toBeInTheDocument()
    expect(within(trigger).getByText('Berlin')).toBeInTheDocument()
  })

  it('keeps the focus in the search after a press on a row, so that people can type on', async () => {
    const user = userEvent.setup()
    render(<Regions />)
    await user.click(screen.getByRole('combobox', { name: /Regions/ }))
    await user.click(screen.getByRole('option', { name: 'Berlin' }))
    expect(screen.getByRole('combobox', { name: 'Search' })).toHaveFocus()
    await user.keyboard('sax')
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(['Saxony', 'Saxony-Anhalt'])
  })

  it('names its list like its search, with no English word of its own', async () => {
    const user = userEvent.setup()
    render(<Regions searchLabel="Regionen suchen" />)
    await user.click(screen.getByRole('combobox', { name: /Regions/ }))
    expect(screen.getByRole('listbox')).toHaveAccessibleName('Regionen suchen')
  })

  it('reports picked options through aria-checked, because aria-selected is the highlight', async () => {
    const user = userEvent.setup()
    render(<Regions initial={['be']} />)
    await user.click(screen.getByRole('combobox', { name: /Regions/ }))
    expect(screen.getByRole('listbox')).not.toHaveAttribute('aria-multiselectable')
    expect(screen.getByRole('option', { name: 'Berlin, selected' })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('option', { name: 'Bavaria' })).toHaveAttribute('aria-checked', 'false')
  })

  it('points assistive tech at the highlighted option after typing', async () => {
    render(<Regions />)
    await userEvent.click(screen.getByRole('combobox', { name: 'Regions' }))
    const search = screen.getByPlaceholderText('Search')
    await userEvent.keyboard('{ArrowDown}')
    await userEvent.type(search, 'hesse')
    await waitFor(() => expect(search).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Hesse' }).id))
  })

  it('moves focus to the search field when Clear removes itself', async () => {
    const user = userEvent.setup()
    render(<Regions initial={['by', 'be']} />)
    await user.click(screen.getByRole('combobox', { name: /Regions/ }))
    const clear = screen.getByRole('button', { name: 'Clear' })
    clear.focus()
    await user.keyboard(' ')
    expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull()
    expect(screen.getByRole('combobox', { name: 'Search' })).toHaveFocus()
  })

  it('clears with Enter on Clear instead of toggling the highlighted option', async () => {
    const user = userEvent.setup()
    render(<Regions initial={['by', 'be']} />)
    await user.click(screen.getByRole('combobox', { name: /Regions/ }))
    screen.getByRole('button', { name: 'Clear' }).focus()
    await user.keyboard('{Enter}')
    expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull()
    expect(screen.queryByTitle('Remove Berlin')).toBeNull()
    expect(screen.queryByTitle('Remove Bavaria')).toBeNull()
  })

  it('removes a chip with its × without opening the list, and the last one with Backspace', async () => {
    const user = userEvent.setup()
    render(<Regions initial={['by', 'be', 'sn']} />)
    await user.click(screen.getByTitle('Remove Berlin'))
    expect(screen.queryByRole('listbox')).toBeNull()
    const trigger = screen.getByRole('combobox', { name: /Regions/ })
    expect(trigger).not.toHaveTextContent('Berlin')
    trigger.focus()
    await user.keyboard('{Backspace}')
    expect(trigger).not.toHaveTextContent('Saxony')
    expect(trigger).toHaveTextContent('Bavaria')
  })

  it('shows three chips, then "+N more"', () => {
    render(<Regions initial={['by', 'be', 'sn', 'st', 'he']} />)
    const trigger = screen.getByRole('combobox', { name: /Regions/ })
    expect(trigger).toHaveTextContent('+2 more')
    expect(trigger).not.toHaveTextContent('Hesse')
  })

  it('disables the rest at the maximum and says so', async () => {
    const user = userEvent.setup()
    render(<Regions initial={['by', 'be']} max={2} />)
    await user.click(screen.getByRole('combobox', { name: /Regions/ }))
    expect(screen.getByRole('option', { name: 'Hesse' })).toHaveAttribute('aria-disabled', 'true')
    expect(screen.getByRole('option', { name: 'Berlin, selected' })).not.toHaveAttribute('aria-disabled', 'true')
    expect(screen.getByText('Up to 2')).toBeInTheDocument()
  })

  it('clears every pick from the footer', async () => {
    const user = userEvent.setup()
    render(<Regions initial={['by', 'be']} />)
    await user.click(screen.getByRole('combobox', { name: /Regions/ }))
    await user.click(screen.getByRole('button', { name: 'Clear' }))
    expect(screen.queryByText('2 selected')).toBeNull()
    expect(screen.getByRole('option', { name: 'Bavaria' })).not.toHaveAttribute('data-picked')
  })

  it('names the popover dialog after the search label', async () => {
    const user = userEvent.setup()
    render(<Regions />)
    await user.click(screen.getByRole('combobox', { name: /Regions/ }))
    expect(screen.getByRole('dialog', { name: 'Search' })).toBeInTheDocument()
  })

  it('announces "No results" through a status region that was already mounted', async () => {
    const user = userEvent.setup()
    render(<MultiSelect aria-label="Tags" options={[{ value: 'bavaria', label: 'Bavaria' }]} />)
    await user.click(screen.getByRole('combobox', { name: /Tags/ }))
    const status = screen.getByRole('status')
    expect(status).toBeEmptyDOMElement()
    await user.type(screen.getByRole('combobox', { name: 'Search' }), 'summer')
    expect(status).toHaveTextContent('No results for "summer"')
  })

  it('offers "Add" for free text only when creatable', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    const { unmount } = render(<MultiSelect aria-label="Tags" options={[]} onValueChange={onValueChange} />)
    await user.click(screen.getByRole('combobox', { name: /Tags/ }))
    await user.type(screen.getByRole('combobox', { name: 'Search' }), 'summer')
    expect(screen.queryByRole('option', { name: /Add/ })).toBeNull()
    expect(screen.getByText('No results for "summer"')).toBeInTheDocument()
    unmount()
    render(<MultiSelect aria-label="Tags" options={[]} creatable onValueChange={onValueChange} />)
    await user.click(screen.getByRole('combobox', { name: /Tags/ }))
    await user.type(screen.getByRole('combobox', { name: 'Search' }), 'summer')
    await user.click(screen.getByRole('option', { name: 'Add "summer"' }))
    expect(onValueChange).toHaveBeenLastCalledWith(['summer'])
  })

  it('does not offer Add for a tag that differs only in case or equals an option value', async () => {
    const user = userEvent.setup()
    render(<MultiSelect aria-label="Tags" options={[{ value: 'eng', label: 'Engineering' }]} defaultValue={['Summer']} creatable />)
    await user.click(screen.getByRole('combobox', { name: /Tags/ }))
    const search = screen.getByRole('combobox', { name: 'Search' })
    await user.type(search, 'summer')
    expect(screen.queryByRole('option', { name: /Add/ })).toBeNull()
    await user.clear(search)
    await user.type(search, 'eng')
    expect(screen.queryByRole('option', { name: /Add/ })).toBeNull()
  })

  it('submits each pick under its name and takes its label, error and required state from Field', () => {
    const { container } = render(
      <form>
        <Field required error="Choose at least one region.">
          <FieldLabel>Regions</FieldLabel>
          <FieldControl><MultiSelect name="regions" options={regions} defaultValue={['by', 'he']} /></FieldControl>
          <FieldMessage />
        </Field>
      </form>,
    )
    expect([...container.querySelectorAll('input[name=regions]')].map((input) => (input as HTMLInputElement).value)).toEqual(['by', 'he'])
    const trigger = screen.getByRole('combobox', { name: /Regions/ })
    expect(trigger).toHaveAttribute('aria-invalid', 'true')
    expect(trigger).toHaveAccessibleDescription('Choose at least one region.')
  })

  it('has no remove buttons while disabled', () => {
    render(<Regions initial={['by']} disabled />)
    expect(screen.queryByTitle('Remove Bavaria')).toBeNull()
    expect(screen.getByRole('combobox', { name: /Regions/ })).toBeDisabled()
  })
})

describe('MultiSelect keys of the closed field and the list position', () => {
  it('opens with ArrowDown on the closed field, and not while it loads', async () => {
    const user = userEvent.setup()
    const { rerender } = render(<Regions loading />)
    screen.getByRole('combobox', { name: /Regions/ }).focus()
    await user.keyboard('{ArrowDown}')
    expect(screen.queryByRole('listbox')).toBeNull()
    rerender(<Regions />)
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('combobox', { name: 'Search' })).toHaveFocus()
  })

  it('scrolls the list to its top when the search text changes', async () => {
    const user = userEvent.setup()
    render(<Regions />)
    await user.click(screen.getByRole('combobox', { name: /Regions/ }))
    const list = screen.getByRole('listbox')
    list.scrollTop = 40
    await user.type(screen.getByRole('combobox', { name: 'Search' }), 'b')
    expect(list.scrollTop).toBe(0)
  })

  it('scrolls the list to its top when a pick empties the search, and leaves it when nothing was searched', async () => {
    const user = userEvent.setup()
    render(<Regions />)
    await user.click(screen.getByRole('combobox', { name: /Regions/ }))
    const list = screen.getByRole('listbox')
    list.scrollTop = 40
    await user.click(screen.getByRole('option', { name: /Bavaria/ }))
    expect(list.scrollTop).toBe(40)
    await user.type(screen.getByRole('combobox', { name: 'Search' }), 'b')
    list.scrollTop = 40
    await user.click(screen.getByRole('option', { name: /Berlin/ }))
    expect(screen.getByRole('combobox', { name: 'Search' })).toHaveValue('')
    expect(list.scrollTop).toBe(0)
  })
})

describe('MultiSelect labels', () => {
  it('names Add and Clear from German labels', async () => {
    const user = userEvent.setup()
    render(<MultiSelect aria-label="Tags" options={[]} defaultValue={['eins']} creatable labels={{ add: (typed) => `„${typed}“ hinzufügen`, clear: 'Leeren' }} />)
    await user.click(screen.getByRole('combobox', { name: /Tags/ }))
    await user.type(screen.getByRole('combobox', { name: 'Search' }), 'zwei')
    expect(screen.getByRole('option', { name: /„zwei“ hinzufügen/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Leeren' })).toBeInTheDocument()
  })

  it('names the chip remove button from German labels', () => {
    render(<Regions initial={['by']} labels={{ remove: (name) => `${name} entfernen` }} />)
    expect(screen.getByTitle('Bavaria entfernen')).toBeInTheDocument()
  })

  it('writes the overflow chip from a German label', () => {
    render(<Regions initial={['by', 'be', 'sn', 'st', 'he']} labels={{ more: (count) => `+${count} weitere` }} />)
    expect(screen.getByText('+2 weitere')).toBeInTheDocument()
  })

  it('writes the status words from German labels', async () => {
    const user = userEvent.setup()
    render(
      <Regions
        initial={['by']}
        max={2}
        labels={{ noResults: (query) => `Keine Treffer für "${query}"`, selectedOption: ', ausgewählt', selected: (count) => `${count} ausgewählt`, upTo: (max) => `Höchstens ${max}` }}
      />,
    )
    await user.click(screen.getByRole('combobox', { name: /Regions/ }))
    expect(screen.getByText('1 ausgewählt')).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /Bavaria/ })).toHaveTextContent(', ausgewählt')
    await user.click(screen.getByRole('option', { name: /Hesse/ }))
    expect(screen.getByText('Höchstens 2')).toBeInTheDocument()
    await user.type(screen.getByPlaceholderText('Search'), 'zz')
    expect(screen.getByText('Keine Treffer für "zz"')).toBeInTheDocument()
  })
})

describe('MultiSelect accessibility', () => {
  it('opens with Enter into a named search, closes with Escape and returns focus to the trigger', async () => {
    const user = userEvent.setup()
    render(<Regions />)
    const trigger = screen.getByRole('combobox', { name: /Regions/ })
    trigger.focus()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('combobox', { name: 'Search' })).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(trigger).toHaveFocus()
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  it('opens with Space into a named search', async () => {
    const user = userEvent.setup()
    render(<Regions />)
    screen.getByRole('combobox', { name: /Regions/ }).focus()
    await user.keyboard(' ')
    expect(screen.getByRole('combobox', { name: 'Search' })).toHaveFocus()
  })

  it('keeps focus on the trigger while loading, marks it busy and does not open', async () => {
    const user = userEvent.setup()
    render(<Regions loading />)
    const trigger = screen.getByRole('combobox', { name: /Regions/ })
    expect(trigger).toHaveAttribute('aria-busy', 'true')
    expect(trigger).toHaveAttribute('aria-disabled', 'true')
    await user.tab()
    await user.keyboard('{Enter}')
    expect(trigger).toHaveFocus()
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  it('hides the chip × from assistive tech', () => {
    render(<Regions initial={['by']} />)
    const trigger = screen.getByRole('combobox', { name: /Regions/ })
    expect(trigger.querySelector('[data-slot=multi-select-chip] [title="Remove Bavaria"]')).toHaveAttribute('aria-hidden', 'true')
  })
})

const suppliers = [
  { value: 'n', label: 'Nordwind GmbH' },
  { value: 'h', label: 'Hafen Logistik' },
]
const found = [
  { value: 's', label: 'Webstuhl AG', description: 'Blocked: unpaid invoices', disabled: true },
  { value: 'w', label: 'Weber & Sohne' },
]

describe('MultiSelect picks and options', () => {
  const search = () => screen.getByRole('combobox', { name: 'Search' })
  const highlighted = () => document.getElementById(search().getAttribute('aria-activedescendant') ?? '')?.textContent

  it('names chips of picks outside the list with valueLabels', () => {
    render(<Regions initial={['c_81', 'by']} valueLabels={{ c_81: 'Bremen' }} />)
    expect(screen.getByRole('combobox', { name: 'Regions' })).toHaveTextContent('Bremen')
    expect(screen.getByTitle('Remove Bremen')).toBeInTheDocument()
  })

  it('lists a created tag in a "Selected" group, where it can be unchecked', async () => {
    const user = userEvent.setup()
    render(<Regions initial={['by', 'be', 'sn', 'summer-sale']} creatable />)
    await user.click(screen.getByRole('combobox', { name: 'Regions' }))
    const group = screen.getByRole('group', { name: 'Selected' })
    expect(within(group).getAllByRole('option')).toHaveLength(1)
    expect(screen.getAllByRole('option')[0]).toHaveAccessibleName('summer-sale, selected')
    expect(screen.getAllByRole('option')[0]).toHaveAttribute('aria-checked', 'true')
    await user.type(search(), 'berl')
    expect(screen.queryByRole('group', { name: 'Selected' })).toBeNull()
    await user.clear(search())
    await user.click(screen.getByRole('option', { name: 'summer-sale, selected' }))
    expect(screen.queryByRole('group', { name: 'Selected' })).toBeNull()
    expect(screen.getByText('3 selected')).toBeInTheDocument()
  })

  it('has no "Selected" group when every pick has a row', async () => {
    render(<Regions initial={['by']} />)
    await userEvent.click(screen.getByRole('combobox', { name: 'Regions' }))
    expect(screen.queryByRole('group', { name: 'Selected' })).toBeNull()
  })

  it('reaches a disabled option with the arrow keys and picks nothing on it', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<MultiSelect aria-label="Suppliers" options={[{ value: 'w', label: 'Weber' }, found[0]!]} onValueChange={onValueChange} />)
    await user.click(screen.getByRole('combobox', { name: 'Suppliers' }))
    const blocked = screen.getByRole('option', { name: /Webstuhl AG.*Blocked: unpaid invoices/ })
    expect(blocked).toHaveAttribute('aria-disabled', 'true')
    expect(blocked).toHaveClass('text-fg-muted')
    await user.keyboard('{ArrowDown}')
    expect(highlighted()).toContain('Webstuhl AG')
    await user.keyboard('{Enter}')
    await user.click(blocked)
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('still skips the rows max disables, also beside a disabled option', async () => {
    const user = userEvent.setup()
    render(<Regions initial={['by']} max={1} options={[...regions.slice(0, 3), { value: 'x', label: 'Hamburg', disabled: true, description: 'Closed' }]} />)
    await user.click(screen.getByRole('combobox', { name: 'Regions' }))
    expect(screen.getByRole('option', { name: 'Berlin' })).toHaveAttribute('aria-disabled', 'true')
    await user.keyboard('{ArrowDown}')
    expect(highlighted()).toContain('Hamburg')
    await user.keyboard('{ArrowUp}')
    expect(highlighted()).toContain('Bavaria')
  })

  it('never highlights a "Selected" row by itself when the list opens; the arrow keys still reach it', async () => {
    const user = userEvent.setup()
    render(<Regions initial={['summer-sale']} creatable />)
    await user.click(screen.getByRole('combobox', { name: 'Regions' }))
    await waitFor(() => expect(highlighted()).toBe('Bavaria'))
    await user.keyboard('{ArrowUp}')
    expect(highlighted()).toContain('summer-sale')
  })

  it.each([
    { kind: 'the Add row', creatable: true, pick: 'north-west', label: undefined, options: ['South', 'North'], text: 'north', added: 'north' },
    { kind: 'the first result', creatable: false, pick: 'x', label: 'Bernburg (closed)', options: ['Berlin'], text: 'ber', added: 'berlin' },
  ])('takes $kind with Enter after typing, not the matching pick in "Selected"', async ({ creatable, pick, label, options, text, added }) => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <MultiSelect
        aria-label="Tags"
        options={options.map((name) => ({ value: name.toLowerCase(), label: name }))}
        defaultValue={[pick]}
        valueLabels={label ? { [pick]: label } : undefined}
        creatable={creatable}
        onValueChange={onValueChange}
      />,
    )
    await user.click(screen.getByRole('combobox', { name: 'Tags' }))
    await user.type(search(), text)
    await user.keyboard('{Enter}')
    expect(onValueChange).toHaveBeenLastCalledWith([pick, added])
  })

  it('leaves "Selected" for the first result when people type after an arrow key', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<MultiSelect aria-label="Tags" options={[{ value: 'be', label: 'Berlin' }]} defaultValue={['x']} valueLabels={{ x: 'Bernburg (closed)' }} onValueChange={onValueChange} />)
    await user.click(screen.getByRole('combobox', { name: 'Tags' }))
    await user.keyboard('{ArrowDown}')
    await user.type(search(), 'ber')
    await user.keyboard('{Enter}')
    expect(onValueChange).toHaveBeenLastCalledWith(['x', 'be'])
  })

  it('removes no earlier pick with a second Enter after "Add"', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<MultiSelect aria-label="Tags" options={[]} defaultValue={['aa', 'bb']} creatable onValueChange={onValueChange} />)
    await user.click(screen.getByRole('combobox', { name: 'Tags' }))
    await user.type(search(), 'cc')
    await user.keyboard('{Enter}{Enter}')
    expect(onValueChange.mock.calls).toEqual([[['aa', 'bb', 'cc']]])
  })

  it('highlights a disabled option that is the only match, so its reason is read', async () => {
    const user = userEvent.setup()
    render(<MultiSelect aria-label="Suppliers" options={[{ value: 'h', label: 'Hafen' }, found[0]!]} />)
    await user.click(screen.getByRole('combobox', { name: 'Suppliers' }))
    await user.type(search(), 'web')
    await waitFor(() => expect(highlighted()).toContain('Blocked: unpaid invoices'))
  })

  it('unchecks a picked option that is disabled, with Enter and a press, and cannot pick it again', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    const options = [{ value: 'w', label: 'Weber', disabled: true }, { value: 's', label: 'Sohne' }]
    const { unmount } = render(<MultiSelect aria-label="Suppliers" options={options} defaultValue={['w', 's']} onValueChange={onValueChange} />)
    await user.click(screen.getByRole('combobox', { name: 'Suppliers' }))
    const weber = () => screen.getByRole('option', { name: /Weber/ })
    expect(weber()).not.toHaveAttribute('aria-disabled', 'true')
    await user.keyboard('{Home}{Enter}')
    expect(onValueChange).toHaveBeenLastCalledWith(['s'])
    expect(weber()).toHaveAttribute('aria-disabled', 'true')
    await user.keyboard('{Home}{Enter}')
    await user.click(weber())
    expect(onValueChange).toHaveBeenCalledTimes(1)
    unmount()
    render(<MultiSelect aria-label="Suppliers" options={options} defaultValue={['w']} onValueChange={onValueChange} />)
    await user.click(screen.getByRole('combobox', { name: 'Suppliers' }))
    await user.click(weber())
    expect(onValueChange).toHaveBeenLastCalledWith([])
  })

  it('keeps focus in the search after a press on a disabled option', async () => {
    const user = userEvent.setup()
    render(<MultiSelect aria-label="Suppliers" options={found} />)
    await user.click(screen.getByRole('combobox', { name: 'Suppliers' }))
    await user.click(screen.getByRole('option', { name: /Webstuhl/ }))
    expect(search()).toHaveFocus()
  })

  it('takes a typed tag that is named like a property of every object', async () => {
    const user = userEvent.setup()
    render(<Regions initial={['constructor']} creatable valueLabels={{ a: 'A' }} />)
    await user.click(screen.getByRole('combobox', { name: 'Regions' }))
    await user.type(search(), 'bav')
    expect(screen.getByRole('combobox', { name: 'Regions' })).toHaveTextContent('constructor')
  })

  it('filters locally without onQueryChange', async () => {
    const user = userEvent.setup()
    render(<Regions />)
    await user.click(screen.getByRole('combobox', { name: 'Regions' }))
    await user.type(search(), 'sax')
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(['Saxony', 'Saxony-Anhalt'])
  })
})

describe('MultiSelect with a server list', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))
  const search = () => screen.getByRole('combobox', { name: 'Search' })
  const type = (text: string) => fireEvent.change(search(), { target: { value: text } })
  const press = (key: string) => fireEvent.keyDown(search(), { key })
  const trigger = () => screen.getByRole('combobox', { name: 'Suppliers' })
  const row = (name: RegExp) => screen.getByRole('option', { name })
  const rows = () => screen.queryAllByRole('option').map((option) => option.textContent)
  const highlighted = () => document.getElementById(search().getAttribute('aria-activedescendant') ?? '')?.textContent
  const status = () => screen.getByRole('status')

  async function open(initial: Partial<ComponentProps<typeof MultiSelect>> = {}) {
    const onQueryChange = vi.fn()
    const onValueChange = vi.fn()
    let props: ComponentProps<typeof MultiSelect> = { 'aria-label': 'Suppliers', options: suppliers, onQueryChange, onValueChange, ...initial }
    function Controlled(next: ComponentProps<typeof MultiSelect>) {
      const [value, setValue] = useState(next.defaultValue ?? [])
      return (
        <MultiSelect
          {...next}
          value={value}
          onValueChange={(picked) => {
            setValue(picked)
            onValueChange(picked)
          }}
        />
      )
    }
    const view = render(<Controlled {...props} />)
    const update = async (next: Partial<ComponentProps<typeof MultiSelect>>) => {
      props = { ...props, ...next }
      view.rerender(<Controlled {...props} />)
      await wait(0)
    }
    fireEvent.click(trigger())
    await wait(0)
    return { onQueryChange, onValueChange, update }
  }

  async function ask(text: string) {
    type(text)
    await wait(300)
  }

  it('reports the query after the pause and shows the rows unfiltered, with the count announced', async () => {
    const { onQueryChange, update } = await open()
    expect(highlighted()).toBe('Nordwind GmbH')
    await ask('web')
    expect(onQueryChange.mock.calls).toEqual([['web']])
    await update({ options: found, resultsFor: 'web' })
    expect(rows()).toHaveLength(2)
    expect(status()).toHaveTextContent('2 results')
  })

  it('says to type when nothing is typed and there are no rows', async () => {
    await open({ options: [] })
    expect(status()).toHaveTextContent('Type to search')
  })

  it('cannot toggle stale rows, then shows "Searching…"', async () => {
    const { onValueChange } = await open()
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
    expect(onValueChange).not.toHaveBeenCalled()
    await wait(300)
    await wait(300)
    expect(status()).toHaveTextContent('Searching…')
    expect(rows()).toEqual([])
  })

  it('ignores a late answer', async () => {
    const { update } = await open()
    await ask('we')
    await ask('web')
    await update({ options: found, resultsFor: 'we' })
    expect(row(/Weber/)).toHaveAttribute('aria-disabled', 'true')
  })

  it('does not pick a row with the repeat of a held Enter', async () => {
    const { onValueChange } = await open()
    fireEvent.keyDown(search(), { key: 'Enter', repeat: true })
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('shows a failed search with Retry and no empty text', async () => {
    const onRetry = vi.fn()
    const { update } = await open({ onRetry })
    await ask('web')
    await update({ error: true })
    expect(status()).toHaveTextContent('Could not search.')
    expect(status()).not.toHaveTextContent('No results')
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalled()
    expect(search()).toHaveFocus()
  })

  it('stays open after a pick, empties the search and reports "" at once', async () => {
    const { onQueryChange, onValueChange, update } = await open()
    await ask('web')
    await update({ options: found, resultsFor: 'web' })
    expect(highlighted()).toContain('Weber')
    press('ArrowDown')
    press('Enter')
    await wait(0)
    expect(onValueChange).toHaveBeenLastCalledWith(['w'])
    expect(search()).toHaveValue('')
    expect(onQueryChange.mock.calls).toEqual([['web'], ['']])
    expect(trigger()).toHaveAttribute('aria-expanded', 'true')
  })

  it('keeps picks that are not in the results in "Selected", above them, unchecked there', async () => {
    const { onValueChange, update } = await open({ defaultValue: ['n'], valueLabels: { n: 'Nordwind GmbH' } })
    expect(screen.queryByRole('group', { name: 'Selected' })).toBeNull()
    await ask('web')
    await update({ options: found, resultsFor: 'web' })
    const group = screen.getByRole('group', { name: 'Selected' })
    expect(within(group).getByRole('option', { name: 'Nordwind GmbH, selected' })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('group', { name: 'Results' })).toBeInTheDocument()
    expect(rows()[0]).toContain('Nordwind')
    expect(highlighted()).toContain('Weber')
    expect(status()).toHaveTextContent('2 results')
    fireEvent.click(row(/Nordwind/))
    await wait(0)
    expect(onValueChange).toHaveBeenLastCalledWith([])
  })

  it('highlights no "Selected" row by itself while rows are stale, but lets the keys reach it', async () => {
    const { onValueChange } = await open({ options: [{ value: 'h', label: 'Hafen Logistik' }], defaultValue: ['n'], valueLabels: { n: 'Nordwind GmbH' } })
    type('w')
    await wait(0)
    expect(row(/Nordwind/)).toHaveAttribute('aria-selected', 'false')
    expect(search()).not.toHaveAttribute('aria-activedescendant')
    press('Enter')
    await wait(300)
    await wait(300)
    expect(search()).not.toHaveAttribute('aria-activedescendant')
    expect(onValueChange).not.toHaveBeenCalled()
    press('ArrowDown')
    await wait(0)
    expect(highlighted()).toContain('Nordwind')
    press('Enter')
    await wait(0)
    expect(onValueChange).toHaveBeenLastCalledWith([])
  })

  it('removes nothing with a second Enter after a pick in a server list without recent rows', async () => {
    const { onValueChange, update } = await open({ options: [], defaultValue: ['n'] })
    await ask('web')
    await update({ options: found, resultsFor: 'web' })
    press('Enter')
    await wait(0)
    await update({ options: [], resultsFor: '' })
    press('Enter')
    await wait(0)
    expect(onValueChange.mock.calls).toEqual([[['n', 'w']]])
  })

  it('removes nothing with Enter on a search without results', async () => {
    const { onValueChange, update } = await open({ defaultValue: ['x'] })
    await ask('zz')
    await update({ options: [], resultsFor: 'zz' })
    expect(search()).not.toHaveAttribute('aria-activedescendant')
    press('Enter')
    await wait(0)
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('highlights a disabled option that is the only result', async () => {
    const { update } = await open({ defaultValue: ['n'] })
    await ask('web')
    await update({ options: [found[0]!], resultsFor: 'web' })
    expect(highlighted()).toContain('Blocked: unpaid invoices')
  })

  it('reports an empty query when it closes with text in the search', async () => {
    const { onQueryChange } = await open()
    await ask('web')
    press('Escape')
    await wait(0)
    expect(trigger()).toHaveAttribute('aria-expanded', 'false')
    expect(onQueryChange.mock.calls).toEqual([['web'], ['']])
  })

  it('has no "Add" row while the search has failed', async () => {
    const { update } = await open({ creatable: true })
    await ask('web')
    await update({ options: [], resultsFor: 'web', error: true })
    expect(status()).toHaveTextContent('Could not search.')
    expect(screen.queryByRole('option', { name: /Add/ })).toBeNull()
  })

  it('goes back to the first result when the text changes after an arrow key', async () => {
    const { update } = await open()
    press('ArrowDown')
    await wait(0)
    expect(highlighted()).toBe('Hafen Logistik')
    await ask('n')
    await update({ resultsFor: 'n' })
    expect(highlighted()).toBe('Nordwind GmbH')
  })

  it('keeps the highlight where the pointer put it', async () => {
    await open()
    fireEvent.pointerMove(row(/Hafen/))
    await wait(0)
    expect(highlighted()).toBe('Hafen Logistik')
  })

  it('ignores the answer to an old query that lands after the right one', async () => {
    const { update } = await open()
    await ask('we')
    await ask('web')
    await update({ options: found, resultsFor: 'web' })
    await update({ options: suppliers, resultsFor: 'we' })
    expect(rows()).toHaveLength(2)
    expect(row(/Weber/)).not.toHaveAttribute('aria-disabled', 'true')
  })

  it('lists every pick under "Selected" while the search has failed, so each can be unchecked', async () => {
    const { onValueChange, update } = await open({ defaultValue: ['n'] })
    await ask('web')
    await update({ error: true })
    const group = screen.getByRole('group', { name: 'Selected' })
    fireEvent.click(within(group).getByRole('option', { name: 'Nordwind GmbH, selected' }))
    await wait(0)
    expect(onValueChange).toHaveBeenLastCalledWith([])
  })

  it('offers "Add" by the rows on screen and the picks, not while they are stale', async () => {
    const { update } = await open({ creatable: true, defaultValue: ['c1'], valueLabels: { c1: 'Weber' } })
    await ask('Weber')
    expect(screen.queryByRole('option', { name: 'Add "Weber"' })).toBeNull()
    await update({ options: [], resultsFor: 'Weber' })
    expect(screen.queryByRole('option', { name: 'Add "Weber"' })).toBeNull()
    await ask('Webers')
    expect(screen.queryByRole('option', { name: 'Add "Webers"' })).toBeNull()
    await update({ resultsFor: 'Webers' })
    expect(row(/Add "Webers"/)).toBeInTheDocument()
    expect(highlighted()).toBe('Add "Webers"')
  })
})
