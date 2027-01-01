import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, type RefObject, useState } from 'react'
import type { DateRange } from 'react-day-picker'
import { de } from 'react-day-picker/locale'
import { FilterBar, FilterDateRange, FilterMultiSelect, FilterSelect } from './filter-bar.js'

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn()
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
})

const statuses = [
  { value: 'pending', label: 'Pending' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
]
const categories = [
  { value: 'shoes', label: 'Shoes' },
  { value: 'bags', label: 'Bags' },
  { value: 'accessories', label: 'Accessories' },
]
const owners = ['Ana', 'Ben', 'Cleo', 'Dan', 'Eva', 'Finn', 'Gil', 'Hana'].map((name) => ({ value: name.toLowerCase(), label: name }))

function Orders(props: { onSearchChange?: (value: string) => void; initialStatus?: string; initialDate?: DateRange; ownersLoading?: boolean; ownersError?: boolean; onRetry?: () => void; searchRef?: RefObject<HTMLInputElement | null> }) {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState(props.initialStatus)
  const [category, setCategory] = useState<string[]>([])
  const [owner, setOwner] = useState<string[]>([])
  const [date, setDate] = useState(props.initialDate)
  return (
    <FilterBar
      searchLabel="Search orders"
      searchRef={props.searchRef}
      searchValue={search}
      onSearchChange={(value) => {
        setSearch(value)
        props.onSearchChange?.(value)
      }}
      results={12}
      onClearAll={() => {
        setSearch('')
        setStatus(undefined)
        setCategory([])
        setOwner([])
        setDate(undefined)
      }}
    >
      <FilterSelect label="Status" options={statuses} value={status} onValueChange={setStatus} />
      <FilterMultiSelect label="Category" options={categories} value={category} onValueChange={setCategory} />
      <FilterMultiSelect label="Owner" options={owners} value={owner} onValueChange={setOwner} loading={props.ownersLoading} error={props.ownersError} onRetry={props.onRetry} />
      <FilterDateRange label="Order date" value={date} onValueChange={setDate} locale="en-GB" />
    </FilterBar>
  )
}

const trigger = (name: RegExp) => screen.getByRole('button', { name })

describe('FilterBar', () => {
  it('applies a one-of filter at once and shows its value in the trigger', async () => {
    const user = userEvent.setup()
    render(<Orders />)
    expect(screen.queryByRole('button', { name: 'Clear all' })).toBeNull()
    await user.click(trigger(/^Status/))
    await user.click(screen.getByRole('option', { name: 'Shipped' }))
    expect(screen.queryByRole('listbox')).toBeNull()
    expect(trigger(/^Status/)).toHaveTextContent('Status: Shipped')
    expect(screen.getByRole('button', { name: 'Clear all' })).toBeInTheDocument()
  })

  it('keeps an any-of filter open while picking and sums extra values as +n', async () => {
    const user = userEvent.setup()
    render(<Orders />)
    await user.click(trigger(/^Category/))
    await user.click(screen.getByRole('option', { name: 'Shoes' }))
    await user.click(screen.getByRole('option', { name: 'Bags' }))
    expect(screen.getByRole('listbox')).not.toHaveAttribute('aria-multiselectable')
    expect(screen.getByRole('option', { name: /^Shoes/ })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('option', { name: /^Bags/ })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByText('2 selected')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(trigger(/^Category/)).toHaveTextContent('Category: Shoes +1')
  })

  it('offers search inside a filter only from 8 options', async () => {
    const user = userEvent.setup()
    render(<Orders />)
    await user.click(trigger(/^Category/))
    expect(screen.queryByRole('combobox', { name: 'Search Category' })).toBeNull()
    await user.keyboard('{Escape}')
    await user.click(trigger(/^Owner/))
    await user.type(screen.getByRole('combobox', { name: 'Search Owner' }), 'cl')
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(['Cleo'])
  })

  it('removes one filter with its × and returns focus to its trigger', async () => {
    const user = userEvent.setup()
    render(<Orders initialStatus="shipped" />)
    await user.click(screen.getByRole('button', { name: 'Remove Status filter' }))
    expect(trigger(/^Status/)).toHaveTextContent(/^Status$/)
    expect(trigger(/^Status/)).toHaveFocus()
    expect(screen.queryByRole('button', { name: 'Clear all' })).toBeNull()
  })

  it('clears every filter and the search with Clear all, then focuses the search', async () => {
    const user = userEvent.setup()
    render(<Orders initialStatus="shipped" />)
    await user.click(screen.getByRole('button', { name: 'Clear all' }))
    expect(trigger(/^Status/)).toHaveTextContent(/^Status$/)
    expect(screen.getByRole('searchbox', { name: 'Search orders' })).toHaveFocus()
  })

  it('gives its search to `searchRef`, also after Clear all', async () => {
    const user = userEvent.setup()
    const searchRef = createRef<HTMLInputElement>()
    render(<Orders initialStatus="shipped" searchRef={searchRef} />)
    expect(searchRef.current).toBe(screen.getByRole('searchbox', { name: 'Search orders' }))
    await user.click(trigger(/^Clear all/))
    expect(searchRef.current).toBe(screen.getByRole('searchbox', { name: 'Search orders' }))
    expect(searchRef.current).toHaveFocus()
  })

  it('focuses "Filters (n)" after Clear all when the bar has no search and the filters are folded away', async () => {
    const user = userEvent.setup()
    const focus = HTMLElement.prototype.focus
    vi.spyOn(HTMLElement.prototype, 'focus').mockImplementation(function (this: HTMLElement, options) {
      if (this.closest('[data-slot=filter-bar-filters]')) return
      focus.call(this, options)
    })
    function Bar() {
      const [status, setStatus] = useState<string | undefined>('shipped')
      return (
        <FilterBar onClearAll={() => setStatus(undefined)}>
          <FilterSelect label="Status" options={statuses} value={status} onValueChange={setStatus} />
        </FilterBar>
      )
    }
    render(<Bar />)
    await user.click(screen.getByRole('button', { name: 'Clear all' }))
    expect(screen.getByRole('button', { name: 'Filters' })).toHaveFocus()
    vi.restoreAllMocks()
  })

  it('names the end-date prompt of a date filter from labels', () => {
    const from = new Date(2026, 10, 14)
    render(
      <FilterBar onClearAll={() => {}}>
        <FilterDateRange label="Datum" locale="en-US" value={{ from, to: undefined }} onValueChange={() => {}} labels={{ chooseEndDate: 'Enddatum wählen' }} />
      </FilterBar>,
    )
    expect(screen.getByRole('button', { name: /Enddatum wählen/ })).toBeInTheDocument()
    expect(screen.queryByText(/choose an end date/)).toBeNull()
  })

  it('names the end-date prompt inside the sheet from labels', async () => {
    const user = userEvent.setup()
    render(
      <FilterBar onClearAll={() => {}}>
        <FilterDateRange label="Datum" locale="en-US" value={{ from: new Date(2026, 10, 14), to: undefined }} onValueChange={() => {}} labels={{ chooseEndDate: 'Enddatum wählen' }} />
      </FilterBar>,
    )
    await user.click(screen.getByRole('button', { name: 'Filters (1)' }))
    const sheet = screen.getByRole('dialog', { name: 'Filters' })
    expect(within(sheet).getByRole('combobox', { name: 'Datum' })).toHaveTextContent('Enddatum wählen')
    expect(within(sheet).queryByText(/choose an end date/)).toBeNull()
  })

  it('clears a multi-select filter with Enter on Clear and keeps focus in the list', async () => {
    const user = userEvent.setup()
    render(<Orders />)
    await user.click(trigger(/^Owner/))
    await user.click(screen.getByRole('option', { name: 'Ana' }))
    await user.click(screen.getByRole('option', { name: 'Ben' }))
    const clear = screen.getByRole('button', { name: 'Clear' })
    clear.focus()
    await user.keyboard('{Enter}')
    expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull()
    expect(screen.getByRole('option', { name: 'Ana' })).toHaveAttribute('aria-checked', 'false')
    expect(screen.getByRole('option', { name: 'Ben' })).toHaveAttribute('aria-checked', 'false')
    expect(screen.getByRole('combobox')).toHaveFocus()
  })

  it('keeps focus in a short list without a search after Clear', async () => {
    const user = userEvent.setup()
    function Short() {
      const [value, setValue] = useState<string[]>(['ana'])
      return (
        <FilterBar onClearAll={() => {}}>
          <FilterMultiSelect label="Team" options={owners.slice(0, 3)} value={value} onValueChange={setValue} />
        </FilterBar>
      )
    }
    render(<Short />)
    await user.click(trigger(/^Team/))
    const clear = screen.getByRole('button', { name: 'Clear' })
    clear.focus()
    await user.keyboard('{Enter}')
    expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull()
    expect(document.activeElement).not.toBe(document.body)
    expect(screen.getByRole('listbox', { name: 'Team' })).toHaveFocus()
  })

  it('keeps focus in a short filter on Tab, going between the options and Clear', async () => {
    const user = userEvent.setup()
    function Short() {
      const [value, setValue] = useState<string[]>([])
      return (
        <FilterBar onClearAll={() => {}}>
          <FilterMultiSelect label="Team" options={owners.slice(0, 3)} value={value} onValueChange={setValue} />
        </FilterBar>
      )
    }
    render(<Short />)
    trigger(/^Team/).focus()
    await user.keyboard('{Enter}')
    const list = screen.getByRole('listbox', { name: 'Team' })
    await user.tab()
    expect(list).toHaveFocus()
    await user.tab({ shift: true })
    expect(list).toHaveFocus()
    await user.keyboard('{Enter}')
    await user.tab()
    expect(screen.getByRole('button', { name: 'Clear' })).toHaveFocus()
    await user.tab()
    expect(list).toHaveFocus()
    await user.tab({ shift: true })
    expect(screen.getByRole('button', { name: 'Clear' })).toHaveFocus()
    await user.tab({ shift: true })
    expect(list).toHaveFocus()
  })

  it('keeps focus in the popover on Retry, then hands it to the options that arrive', async () => {
    const user = userEvent.setup()
    const { rerender } = render(<Orders ownersError onRetry={() => rerender(<Orders ownersLoading />)} />)
    await user.click(trigger(/^Owner/))
    screen.getByRole('button', { name: 'Retry' }).focus()
    await user.keyboard('{Enter}')
    expect(document.activeElement).not.toBe(document.body)
    rerender(<Orders />)
    expect(screen.getByRole('combobox', { name: 'Search Owner' })).toHaveFocus()
  })

  it('waits 300ms after typing stops before searching', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    try {
      const onSearchChange = vi.fn()
      render(<Orders onSearchChange={onSearchChange} />)
      const box = screen.getByRole('searchbox', { name: 'Search orders' })
      fireEvent.change(box, { target: { value: 'sho' } })
      act(() => vi.advanceTimersByTime(200))
      fireEvent.change(box, { target: { value: 'shoe' } })
      act(() => vi.advanceTimersByTime(299))
      expect(onSearchChange).not.toHaveBeenCalled()
      act(() => vi.advanceTimersByTime(1))
      expect(onSearchChange).toHaveBeenCalledOnce()
      expect(onSearchChange).toHaveBeenCalledWith('shoe')
      expect(screen.getByRole('button', { name: 'Clear all' })).toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })

  it('shows loading and an error with Retry inside a filter whose options come from a server', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    const { unmount } = render(<Orders ownersLoading />)
    await user.click(trigger(/^Owner/))
    expect(screen.getByRole('status')).toHaveTextContent('Loading options')
    unmount()
    render(<Orders ownersError onRetry={onRetry} />)
    await user.click(trigger(/^Owner/))
    expect(screen.getByText('Could not load the options.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('shows a date range in words and clears it with its ×', async () => {
    const user = userEvent.setup()
    render(<Orders initialDate={{ from: new Date(2026, 10, 1), to: new Date(2026, 10, 30) }} />)
    expect(trigger(/^Order date/)).toHaveTextContent('Order date: 1 Nov – 30 Nov 2026')
    await user.click(screen.getByRole('button', { name: 'Remove Order date filter' }))
    expect(trigger(/^Order date/)).toHaveTextContent(/^Order date$/)
  })

  it('folds the filters into "Filters (n)" below 480px, with a Sheet that applies at once', async () => {
    const user = userEvent.setup()
    render(<Orders initialStatus="shipped" />)
    expect(document.querySelector('[data-slot=filter-bar]')).toHaveClass('@container')
    expect(document.querySelector('[data-slot=filter-bar-filters]')).toHaveClass('@max-[480px]:hidden')
    const fold = screen.getByRole('button', { name: 'Filters (1)' })
    expect(fold).toHaveClass('@max-[480px]:inline-flex')
    await user.click(fold)
    const sheet = screen.getByRole('dialog', { name: 'Filters' })
    await user.click(within(sheet).getByRole('checkbox', { name: 'Bags' }))
    expect(within(sheet).getByRole('radio', { name: 'Shipped' })).toBeChecked()
    await user.click(within(sheet).getByRole('radio', { name: 'All' }))
    await user.click(within(sheet).getByRole('button', { name: 'Show 12 results' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('button', { name: 'Filters (1)' })).toHaveFocus()
    expect(trigger(/^Category/)).toHaveTextContent('Category: Bags')
    expect(trigger(/^Status/)).toHaveTextContent(/^Status$/)
  })
})

describe('FilterBar labels', () => {
  const bar = {
    filters: (count: number) => (count > 0 ? `Filter (${count})` : 'Filter'),
    clearAll: 'Alle löschen',
    close: 'Schließen',
    showResults: (count?: number) => (count === undefined ? 'Ergebnisse anzeigen' : `${count} Ergebnisse anzeigen`),
  }
  const filter = {
    remove: (label: string) => `Filter ${label} entfernen`,
    search: (label: string) => `${label} durchsuchen`,
    loading: 'Optionen werden geladen',
    error: 'Optionen konnten nicht geladen werden.',
    retry: 'Erneut versuchen',
    noResults: (query: string) => `Keine Ergebnisse für „${query}“`,
    selected: (count: number) => `${count} ausgewählt`,
    selectedOption: ', ausgewählt',
    clear: 'Leeren',
    selectedGroup: 'Ausgewählt',
  }

  it('takes the words of the bar, its sheet and its filters from labels', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    const { rerender } = render(
      <FilterBar onClearAll={() => {}} results={12} labels={bar}>
        <FilterSelect label="Status" options={statuses} value="shipped" onValueChange={() => {}} labels={filter} />
        <FilterMultiSelect label="Kategorie" options={owners} value={['ana', 'ben']} onValueChange={() => {}} labels={filter} />
      </FilterBar>,
    )
    await user.click(screen.getByRole('button', { name: 'Filter (2)' }))
    const sheet = screen.getByRole('dialog', { name: 'Filter' })
    expect(within(sheet).getByRole('button', { name: 'Alle löschen' })).toBeInTheDocument()
    expect(within(sheet).getByRole('button', { name: '12 Ergebnisse anzeigen' })).toBeInTheDocument()
    expect(within(sheet).getByRole('button', { name: 'Schließen' })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.getAllByRole('button', { name: 'Filter Status entfernen' })).toHaveLength(1)
    await user.click(screen.getByRole('button', { name: /^Kategorie/ }))
    expect(screen.getByRole('option', { name: 'Ana, ausgewählt' })).toBeInTheDocument()
    await user.type(screen.getByRole('combobox', { name: 'Kategorie durchsuchen' }), 'zzz')
    expect(screen.getByText('Keine Ergebnisse für „zzz“')).toBeInTheDocument()
    await user.clear(screen.getByRole('combobox', { name: 'Kategorie durchsuchen' }))
    expect(screen.getByText('2 ausgewählt')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Leeren' })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    rerender(
      <FilterBar onClearAll={() => {}} labels={bar}>
        <FilterMultiSelect label="Owner" options={owners} value={[]} onValueChange={() => {}} loading labels={filter} />
      </FilterBar>,
    )
    await user.click(screen.getByRole('button', { name: /^Owner/ }))
    expect(screen.getByText('Optionen werden geladen')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    rerender(
      <FilterBar onClearAll={() => {}} labels={bar}>
        <FilterMultiSelect label="Owner" options={owners} value={[]} onValueChange={() => {}} error onRetry={onRetry} labels={filter} />
      </FilterBar>,
    )
    await user.click(screen.getByRole('button', { name: /^Owner/ }))
    expect(screen.getByText(/Optionen konnten nicht geladen werden\./)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Erneut versuchen' }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('names the search field and the words of a multi filter inside the sheet from labels', async () => {
    const user = userEvent.setup()
    render(
      <FilterBar onClearAll={() => {}} labels={bar}>
        <FilterMultiSelect label="Kategorie" options={owners} value={[owners[0]!.value]} onValueChange={() => {}} labels={filter} />
      </FilterBar>,
    )
    await user.click(screen.getByRole('button', { name: 'Filter (1)' }))
    const sheet = screen.getByRole('dialog', { name: 'Filter' })
    await user.click(within(sheet).getByRole('combobox', { name: /Kategorie/ }))
    expect(screen.getByPlaceholderText('Kategorie durchsuchen')).toBeInTheDocument()
    expect(screen.getByText('1 ausgewählt')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Leeren' })).toBeInTheDocument()
    await user.type(screen.getByPlaceholderText('Kategorie durchsuchen'), 'zzz')
    expect(screen.getByText('Keine Ergebnisse für „zzz“')).toBeInTheDocument()
  })

  it('names the group of picks outside the options of a long multi filter in the sheet', async () => {
    const user = userEvent.setup()
    const many = Array.from({ length: 8 }, (_, i) => ({ value: `o${i}`, label: `Option ${i}` }))
    render(
      <FilterBar onClearAll={() => {}} labels={bar}>
        <FilterMultiSelect label="Kategorie" options={many} value={['from-url']} onValueChange={() => {}} labels={filter} />
      </FilterBar>,
    )
    await user.click(screen.getByRole('button', { name: 'Filter (1)' }))
    await user.click(within(screen.getByRole('dialog', { name: 'Filter' })).getByRole('combobox', { name: /Kategorie/ }))
    expect(screen.getByRole('group', { name: 'Ausgewählt' })).toBeInTheDocument()
  })

  it('names the chips of a multi filter inside the sheet from labels', async () => {
    const user = userEvent.setup()
    render(
      <FilterBar onClearAll={() => {}} labels={bar}>
        <FilterMultiSelect label="Kategorie" options={owners} value={owners.slice(0, 1).map((owner) => owner.value)} onValueChange={() => {}} labels={{ ...filter, removeOption: (name: string) => `${name} abwählen` }} />
      </FilterBar>,
    )
    await user.click(screen.getByRole('button', { name: 'Filter (1)' }))
    expect(screen.getByTitle(`${owners[0]!.label} abwählen`)).toBeInTheDocument()
  })

  it('falls back to the English words when a label is explicitly undefined', () => {
    render(<FilterBar onClearAll={() => {}} labels={{ clearAll: undefined, filters: undefined }}><FilterSelect label="Status" options={owners} value={owners[0]!.value} onValueChange={() => {}} /></FilterBar>)
    expect(screen.getByRole('button', { name: 'Clear all' })).toBeInTheDocument()
  })

  it('names the date filter remove button from labels', () => {
    render(
      <FilterBar onClearAll={() => {}} labels={bar}>
        <FilterDateRange label="Datum" value={{ from: new Date(2026, 10, 1), to: new Date(2026, 10, 30) }} onValueChange={() => {}} labels={filter} />
      </FilterBar>,
    )
    expect(screen.getByRole('button', { name: 'Filter Datum entfernen' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Alle löschen' })).toBeInTheDocument()
  })
})

describe('FilterBar popover opened from the keyboard', () => {
  async function open(name: RegExp) {
    const user = userEvent.setup()
    trigger(name).focus()
    await user.keyboard('{Enter}')
    return user
  }

  it('picks an option of a short filter with the arrow keys and Enter', async () => {
    render(<Orders />)
    const user = await open(/^Status/)
    expect(screen.getByRole('listbox', { name: 'Status' })).toHaveFocus()
    await user.keyboard('{ArrowDown}{Enter}')
    expect(screen.getByRole('button', { name: 'Status: Shipped' })).toBeInTheDocument()
  })

  it('adds a pick to a short any-of filter instead of landing on Clear', async () => {
    render(<Orders />)
    const user = userEvent.setup()
    await user.click(trigger(/^Category/))
    await user.click(screen.getByRole('option', { name: 'Shoes' }))
    await user.keyboard('{Escape}')
    await open(/^Category: Shoes$/)
    await user.keyboard('{ArrowDown}{Enter}')
    expect(screen.getByRole('button', { name: 'Category: Shoes +1' })).toBeInTheDocument()
  })

  it('focuses the search of a long filter', async () => {
    render(<Orders />)
    await open(/^Owner/)
    expect(screen.getByRole('combobox')).toHaveFocus()
  })

  it('moves focus to the options once they arrive from a server', async () => {
    const { rerender } = render(<Orders ownersLoading />)
    await open(/^Owner/)
    rerender(<Orders />)
    expect(screen.getByRole('combobox')).toHaveFocus()
  })
})

describe('FilterBar popup names and the sheet clear', () => {
  it.each([/^Status/, /^Category/, /^Owner/, /^Order date/])('names the popup of the %s filter after it', async (name) => {
    const user = userEvent.setup()
    render(<Orders />)
    await user.click(trigger(name))
    expect(screen.getByRole('dialog', { name })).toBeInTheDocument()
  })

  it('takes a long one-of filter in the sheet back to All and names its search after the filter', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    function Sheeted() {
      const [value, setValue] = useState<string | undefined>('ana')
      return (
        <FilterBar onClearAll={() => setValue(undefined)}>
          <FilterSelect label="Owner" options={owners} value={value} onValueChange={(next) => { setValue(next); onValueChange(next) }} />
        </FilterBar>
      )
    }
    render(<Sheeted />)
    await user.click(screen.getByRole('button', { name: /^Filters/ }))
    const sheet = screen.getByRole('dialog', { name: 'Filters' })
    const field = within(sheet).getByRole('combobox', { name: 'Owner' })
    await user.click(field)
    expect(screen.getByRole('dialog', { name: 'Search Owner' })).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Search Owner' })).toHaveAttribute('placeholder', 'Search Owner')
    await user.keyboard('{Escape}')
    await user.click(within(sheet).getByRole('button', { name: 'Clear Owner' }))
    expect(onValueChange).toHaveBeenCalledWith(undefined)
    expect(field).toHaveTextContent('All')
    expect(field).toHaveFocus()
  })

  it('words an empty search of a long one-of filter in the sheet with the filter\'s noResults', async () => {
    const user = userEvent.setup()
    render(
      <FilterBar onClearAll={() => {}}>
        <FilterSelect label="Owner" options={owners} value="ana" onValueChange={() => {}} labels={{ noResults: (query) => `Kein Treffer für „${query}“` }} />
      </FilterBar>,
    )
    await user.click(screen.getByRole('button', { name: /^Filters/ }))
    await user.click(within(screen.getByRole('dialog', { name: 'Filters' })).getByRole('combobox', { name: 'Owner' }))
    await user.type(screen.getByRole('combobox', { name: 'Search Owner' }), 'zz')
    expect(screen.getByText('Kein Treffer für „zz“')).toBeInTheDocument()
  })

  it('passes calendarProps to the calendar of a date range filter, in the bar and in the sheet', async () => {
    const user = userEvent.setup()
    render(
      <FilterBar onClearAll={() => {}}>
        <FilterDateRange label="Datum" value={undefined} onValueChange={() => {}} calendarProps={{ locale: de, defaultMonth: new Date(2026, 9, 1) }} />
      </FilterBar>,
    )
    await user.click(screen.getByRole('button', { name: 'Datum' }))
    expect(screen.getByRole('grid', { name: 'Oktober 2026' })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    await user.click(screen.getByRole('button', { name: /^Filters/ }))
    await user.click(within(screen.getByRole('dialog', { name: 'Filters' })).getByRole('combobox', { name: 'Datum' }))
    expect(screen.getByRole('grid', { name: 'Oktober 2026' })).toBeInTheDocument()
  })

  it('takes the words of an empty filter in the sheet from `labels.placeholder`', async () => {
    const user = userEvent.setup()
    render(
      <FilterBar onClearAll={() => {}}>
        <FilterMultiSelect label="Inhaber" options={owners} value={[]} onValueChange={() => {}} labels={{ placeholder: 'Auswählen' }} />
        <FilterDateRange label="Datum" value={undefined} onValueChange={() => {}} labels={{ placeholder: 'Zeitraum wählen' }} />
      </FilterBar>,
    )
    await user.click(screen.getByRole('button', { name: /^Filters/ }))
    const sheet = screen.getByRole('dialog', { name: 'Filters' })
    expect(within(sheet).getByRole('combobox', { name: 'Inhaber' })).toHaveTextContent('Auswählen')
    expect(within(sheet).getByRole('combobox', { name: 'Datum' })).toHaveTextContent('Zeitraum wählen')
  })

  it('puts the best match first in a searched list, and goes back to the given order without a search', async () => {
    const user = userEvent.setup()
    const teams = ['Reorder desk', 'Border control', 'Order', 'Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon'].map((label) => ({ value: label, label }))
    render(<FilterBar onClearAll={() => {}}><FilterSelect label="Team" options={teams} value={undefined} onValueChange={() => {}} /></FilterBar>)
    await user.click(screen.getByRole('button', { name: 'Team' }))
    const names = () => screen.queryAllByRole('option').map((option) => option.textContent)
    const search = screen.getByRole('combobox', { name: 'Search Team' })
    await user.type(search, 'order')
    await waitFor(() => expect(names()).toEqual(['Order', 'Reorder desk', 'Border control']))
    expect(screen.getByRole('option', { name: 'Order' })).toHaveAttribute('aria-selected', 'true')
    await user.clear(search)
    await waitFor(() => expect(names()).toEqual(teams.map((team) => team.label)))
  })
})
