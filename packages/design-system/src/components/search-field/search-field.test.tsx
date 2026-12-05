import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../dialog/dialog.js'
import { SearchField } from './search-field.js'

function Search({ onSearch = () => {}, initial = '' }: { onSearch?: (value: string) => void; initial?: string }) {
  const [value, setValue] = useState(initial)
  return (
    <>
      <SearchField
        aria-label="Search orders"
        value={value}
        onSearch={(next) => {
          setValue(next)
          onSearch(next)
        }}
      />
      <button type="button" onClick={() => setValue('')}>Reset outside</button>
    </>
  )
}

const box = () => screen.getByRole('searchbox', { name: 'Search orders' })

describe('SearchField', () => {
  it('searches 300ms after typing stops, and at once on Enter', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    try {
      const onSearch = vi.fn()
      render(<Search onSearch={onSearch} />)
      fireEvent.change(box(), { target: { value: 'an' } })
      act(() => vi.advanceTimersByTime(299))
      expect(onSearch).not.toHaveBeenCalled()
      act(() => vi.advanceTimersByTime(1))
      expect(onSearch).toHaveBeenLastCalledWith('an')
      fireEvent.change(box(), { target: { value: 'ana' } })
      fireEvent.keyDown(box(), { key: 'Enter' })
      expect(onSearch).toHaveBeenLastCalledWith('ana')
      act(() => vi.advanceTimersByTime(300))
      expect(onSearch).toHaveBeenCalledTimes(2)
    } finally {
      vi.useRealTimers()
    }
  })

  it('ignores Escape and Enter while an IME composes', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    try {
      const onSearch = vi.fn()
      render(<Search onSearch={onSearch} />)
      fireEvent.change(box(), { target: { value: 'an' } })
      fireEvent.keyDown(box(), { key: 'Escape', isComposing: true })
      expect(box()).toHaveValue('an')
      fireEvent.keyDown(box(), { key: 'Enter', isComposing: true })
      expect(onSearch).not.toHaveBeenCalled()
    } finally {
      vi.useRealTimers()
    }
  })

  it('clears with its button at once and keeps focus in the field', async () => {
    const user = userEvent.setup()
    const onSearch = vi.fn()
    render(<Search onSearch={onSearch} initial="ana" />)
    await user.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(box()).toHaveValue('')
    expect(onSearch).toHaveBeenLastCalledWith('')
    expect(box()).toHaveFocus()
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull()
  })

  it('clears a filled field with Escape inside a dialog without closing it; Escape on an empty field closes it', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(
      <Dialog open onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogTitle>Pick a customer</DialogTitle>
          <DialogDescription>Search by name</DialogDescription>
          <SearchField aria-label="Search customers" defaultValue="ana" onSearch={() => {}} />
        </DialogContent>
      </Dialog>,
    )
    const field = screen.getByRole('searchbox', { name: 'Search customers' })
    field.focus()
    await user.keyboard('{Escape}')
    expect(field).toHaveValue('')
    expect(onOpenChange).not.toHaveBeenCalled()
    await user.keyboard('{Escape}')
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('shows a spinner in place of the search icon while searching', () => {
    const { rerender } = render(<SearchField aria-label="Search orders" onSearch={() => {}} />)
    expect(document.querySelector('[data-slot=search-field] [data-slot=spinner]')).toBeNull()
    rerender(<SearchField aria-label="Search orders" onSearch={() => {}} searching />)
    expect(document.querySelector('[data-slot=search-field] [data-slot=spinner]')).toBeInTheDocument()
    expect(box()).not.toBeDisabled()
  })

  it('follows a value changed outside, and drops a search that was waiting', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    try {
      const onSearch = vi.fn()
      render(<Search onSearch={onSearch} initial="ana" />)
      fireEvent.change(box(), { target: { value: 'anab' } })
      fireEvent.click(screen.getByRole('button', { name: 'Reset outside' }))
      expect(box()).toHaveValue('')
      act(() => vi.advanceTimersByTime(300))
      expect(onSearch).not.toHaveBeenCalled()
    } finally {
      vi.useRealTimers()
    }
  })

  it('names its clear button from labels', () => {
    render(<SearchField aria-label="Suche" defaultValue="x" onSearch={() => {}} labels={{ clear: 'Suche leeren' }} />)
    expect(screen.getByRole('button', { name: 'Suche leeren' })).toBeInTheDocument()
  })
})
