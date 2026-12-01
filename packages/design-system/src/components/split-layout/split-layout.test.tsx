import { render, screen, within } from '@testing-library/react'
import { SplitLayout, SplitList, SplitListItem } from './split-layout.js'

function Example({ detailOpen }: { detailOpen: boolean }) {
  return (
    <SplitLayout
      listLabel="Lab results"
      listHeader={<h2>Results (2)</h2>}
      list={
        <SplitList>
          <SplitListItem href="#1" title="Ana Weber" meta="Glucose · 08:10" badge={<span>High</span>} current />
          <SplitListItem href="#2" title="Jonas Keller" meta="TSH · 08:40" />
        </SplitList>
      }
      detailOpen={detailOpen}
    >
      <h2>Fasting glucose</h2>
    </SplitLayout>
  )
}

describe('SplitLayout', () => {
  it('shows a labelled list pane and the detail pane, each scrolling on its own', () => {
    render(<Example detailOpen />)
    const list = screen.getByRole('region', { name: 'Lab results' })
    expect(list).toHaveTextContent('Results (2)')
    expect(list.querySelector('[data-slot=split-layout-rows]')).toHaveClass('overflow-y-auto')
    expect(document.querySelector('[data-slot=split-layout-detail]')).toHaveClass('overflow-y-auto')
    expect(screen.getByRole('heading', { name: 'Fasting glucose' })).toBeInTheDocument()
  })

  it('shows one pane below 768px: the detail when a record is open, the list otherwise', () => {
    const { rerender } = render(<Example detailOpen />)
    const root = document.querySelector('[data-slot=split-layout]')!
    expect(root).toHaveAttribute('data-detail', 'open')
    expect(screen.getByRole('region', { name: 'Lab results' })).toHaveClass('group-data-[detail=open]/split:@max-[767px]:hidden')
    expect(document.querySelector('[data-slot=split-layout-detail]')).toHaveClass('group-data-[detail=closed]/split:@max-[767px]:hidden')
    rerender(<Example detailOpen={false} />)
    expect(root).toHaveAttribute('data-detail', 'closed')
  })

  it('shows the Back link above the record only when one pane shows', () => {
    render(<SplitLayout listLabel="Lab results" list={null} detailOpen back={<a href="#results">Back to results</a>}>record</SplitLayout>)
    const back = screen.getByRole('link', { name: 'Back to results' }).closest('[data-slot=split-layout-back]')
    expect(back).toHaveClass('hidden', '@max-[767px]:block')
  })
})

describe('SplitListItem', () => {
  it('is a link with a title, a meta line and a badge, marked current when open', () => {
    render(<Example detailOpen />)
    const rows = within(screen.getByRole('list')).getAllByRole('link')
    expect(rows).toHaveLength(2)
    expect(rows[0]).toHaveAttribute('aria-current', 'page')
    expect(rows[0]).toHaveTextContent('Ana WeberHighGlucose · 08:10')
    expect(rows[1]).not.toHaveAttribute('aria-current')
  })

  it('renders through its child for a router link', () => {
    render(<SplitList><SplitListItem asChild title="Ana Weber"><a href="/results/1" data-router="yes" /></SplitListItem></SplitList>)
    expect(screen.getByRole('link', { name: /Ana Weber/ })).toHaveAttribute('data-router', 'yes')
  })
})
