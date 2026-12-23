import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Pagination, paginationSlots } from './pagination.js'
import { DirectionProvider } from '../../lib/direction.js'

describe('paginationSlots', () => {
  const cases = Array.from({ length: 15 }, (_, i) => i + 1).flatMap((total) =>
    Array.from({ length: total }, (_, i) => [total, i + 1] as const),
  )

  it.each(cases)('total %i, page %i: at most 7 slots, no ellipsis hiding one page, first/last/current present', (total, page) => {
    const slots = paginationSlots(page, total)
    expect(slots.length).toBeLessThanOrEqual(7)
    expect(slots).toContain(1)
    expect(slots).toContain(total)
    expect(slots).toContain(page)
    if (total > 7) expect(slots).toHaveLength(7)
    slots.forEach((slot, i) => {
      if (slot !== '…') return
      const hidden = (slots[i + 1] as number) - (slots[i - 1] as number) - 1
      expect(hidden).toBeGreaterThanOrEqual(2)
    })
    const numbers = slots.filter((s): s is number => s !== '…')
    expect(numbers).toEqual([...numbers].sort((a, b) => a - b))
    expect(new Set(numbers).size).toBe(numbers.length)
  })

  it('matches the prototype for total 12', () => {
    expect(paginationSlots(2, 12)).toEqual([1, 2, 3, 4, 5, '…', 12])
    expect(paginationSlots(6, 12)).toEqual([1, '…', 5, 6, 7, '…', 12])
    expect(paginationSlots(11, 12)).toEqual([1, '…', 8, 9, 10, 11, 12])
  })
})

function Controlled({ initial = 2, count = 12 }: { initial?: number; count?: number }) {
  const [page, setPage] = useState(initial)
  return <Pagination page={page} pageCount={count} onPageChange={setPage} showCount />
}

describe('Pagination', () => {
  it('marks the current page and shows the count', () => {
    render(<Controlled />)
    expect(screen.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('button', { name: 'Page 2' })).toHaveClass('bg-primary-soft')
    expect(screen.getByText('Page 2 of 12')).toBeInTheDocument()
  })

  it('announces the page count politely when the page changes', async () => {
    render(<Controlled />)
    const count = screen.getByText('Page 2 of 12')
    expect(count).toHaveAttribute('aria-live', 'polite')
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }))
    expect(screen.getByText('Page 3 of 12')).toBe(count)
  })

  it('goes to a page, previous and next', async () => {
    const onPageChange = vi.fn()
    render(<Pagination page={3} pageCount={12} onPageChange={onPageChange} />)
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }))
    await userEvent.click(screen.getByRole('button', { name: 'Previous page' }))
    await userEvent.click(screen.getByRole('button', { name: 'Page 5' }))
    expect(onPageChange.mock.calls).toEqual([[4], [2], [5]])
  })

  it('disables previous on the first page and next on the last', () => {
    const { rerender } = render(<Pagination page={1} pageCount={3} onPageChange={() => {}} />)
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled()
    rerender(<Pagination page={3} pageCount={3} onPageChange={() => {}} />)
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled()
  })

  it('keeps focus on the clicked control after re-render', async () => {
    render(<Controlled />)
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }))
    expect(screen.getByRole('button', { name: 'Next page' })).toHaveFocus()
    await userEvent.click(screen.getByRole('button', { name: 'Page 4' }))
    expect(screen.getByRole('button', { name: 'Page 4' })).toHaveFocus()
  })

  it('never moves focus on an outside page change, even after clicking the current page', async () => {
    function Outside() {
      const [page, setPage] = useState(3)
      return (
        <>
          <input aria-label="search" onChange={() => setPage(1)} />
          <Pagination page={page} pageCount={12} onPageChange={setPage} />
        </>
      )
    }
    render(<Outside />)
    await userEvent.click(screen.getByRole('button', { name: 'Page 3' }))
    await userEvent.type(screen.getByLabelText('search'), 'a')
    expect(screen.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByLabelText('search')).toHaveFocus()
  })

  it('leaves focus alone when a clicked page arrives after people moved on', async () => {
    const tree = (page: number) => (
      <>
        <input aria-label="search" />
        <Pagination page={page} pageCount={12} onPageChange={() => {}} />
      </>
    )
    const { rerender } = render(tree(3))
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }))
    await userEvent.click(screen.getByRole('textbox', { name: 'search' }))
    rerender(tree(4))
    expect(screen.getByRole('textbox', { name: 'search' })).toHaveFocus()
  })

  it('keeps focus management when the consumer passes a ref', async () => {
    const ref = { current: null as HTMLElement | null }
    function WithRef() {
      const [page, setPage] = useState(2)
      return <Pagination ref={ref} page={page} pageCount={12} onPageChange={setPage} />
    }
    render(<WithRef />)
    expect(ref.current).toBe(screen.getByRole('navigation'))
    await userEvent.click(screen.getByRole('button', { name: 'Previous page' }))
    expect(screen.getByRole('button', { name: 'Page 1' })).toHaveFocus()
  })

  it('moves focus to the current page when the clicked control becomes disabled', async () => {
    render(<Controlled initial={2} />)
    await userEvent.click(screen.getByRole('button', { name: 'Previous page' }))
    expect(screen.getByRole('button', { name: 'Page 1' })).toHaveFocus()
  })
})

describe('Pagination labels', () => {
  it('names the controls from German labels', () => {
    render(
      <Pagination
        page={2}
        pageCount={12}
        onPageChange={() => {}}
        labels={{ navigation: 'Seitennavigation', previousPage: 'Vorherige Seite', nextPage: 'Nächste Seite', page: (n) => `Seite ${n}` }}
      />,
    )
    expect(screen.getByRole('navigation', { name: 'Seitennavigation' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Vorherige Seite' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Nächste Seite' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Seite 2' })).toHaveAttribute('aria-current', 'page')
  })

  it('writes the count from a German label', () => {
    render(<Pagination page={2} pageCount={12} onPageChange={() => {}} showCount labels={{ count: (page, total) => `Seite ${page} von ${total}` }} />)
    expect(screen.getByText('Seite 2 von 12')).toBeInTheDocument()
  })
})

describe('Pagination in right-to-left', () => {
  it('mirrors the previous and next chevrons', () => {
    render(
      <DirectionProvider dir="rtl">
        <div dir="rtl">
          <Pagination page={2} pageCount={5} onPageChange={() => {}} />
        </div>
      </DirectionProvider>,
    )
    for (const name of ['Previous page', 'Next page']) {
      expect(screen.getByRole('button', { name }).querySelector('svg')).toHaveClass('rtl:rotate-180')
    }
  })
})
