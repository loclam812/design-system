import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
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

  it('reports picked options through aria-checked, because cmdk uses aria-selected for the highlight', async () => {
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
