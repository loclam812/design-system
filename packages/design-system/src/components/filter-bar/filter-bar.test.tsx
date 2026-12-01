import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import type { DateRange } from 'react-day-picker'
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

function Orders(props: { onSearchChange?: (value: string) => void; initialStatus?: string; initialDate?: DateRange; ownersLoading?: boolean; ownersError?: boolean; onRetry?: () => void }) {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState(props.initialStatus)
  const [category, setCategory] = useState<string[]>([])
  const [owner, setOwner] = useState<string[]>([])
  const [date, setDate] = useState(props.initialDate)
  return (
    <FilterBar
      searchLabel="Search orders"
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
    expect(screen.getByRole('listbox')).toHaveAttribute('aria-multiselectable', 'true')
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
