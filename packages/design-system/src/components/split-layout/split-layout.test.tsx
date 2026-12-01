import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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

  it('lets each pane lay out by its own width, and gives the list the full width when no record pane is rendered', () => {
    render(<Example detailOpen />)
    expect(screen.getByRole('region', { name: 'Lab results' })).toHaveClass('@container')
    expect(document.querySelector('[data-slot=split-layout-detail]')).toHaveClass('@container', 'empty:hidden')
    expect(document.querySelector('[data-slot=split-layout]')).toHaveClass('@container/split')
  })

  it('shows one pane below 768px: the detail when a record is open, the list otherwise', () => {
    const { rerender } = render(<Example detailOpen />)
    const root = document.querySelector('[data-slot=split-layout]')!
    expect(root).toHaveAttribute('data-detail', 'open')
    expect(screen.getByRole('region', { name: 'Lab results' })).toHaveClass('group-data-[detail=open]/split:@max-[768px]/split:hidden')
    expect(document.querySelector('[data-slot=split-layout-detail]')).toHaveClass('group-data-[detail=closed]/split:@max-[768px]/split:hidden')
    rerender(<Example detailOpen={false} />)
    expect(root).toHaveAttribute('data-detail', 'closed')
  })

  it('shows the Back link above the record only when one pane shows', () => {
    render(<SplitLayout listLabel="Lab results" list={null} detailOpen back={<a href="#results">Back to results</a>}>record</SplitLayout>)
    const back = screen.getByRole('link', { name: 'Back to results' }).closest('[data-slot=split-layout-back]')
    expect(back).toHaveClass('hidden', '@max-[768px]/split:block')
  })

  it('leaves the record pane empty, Back included, when no record is rendered', () => {
    render(<SplitLayout listLabel="Lab results" list={null} detailOpen={false} back={<a href="#results">Back to results</a>}>{null}</SplitLayout>)
    expect(document.querySelector('[data-slot=split-layout-detail]')).toBeEmptyDOMElement()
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

describe('SplitList keyboard', () => {
  function Queue({ current }: { current?: number }) {
    return (
      <SplitList>
        {['Ana Weber', 'Jonas Keller', 'Mira Schulz'].map((name, index) => (
          <SplitListItem key={name} href={`#${index}`} title={name} current={index === current} />
        ))}
      </SplitList>
    )
  }

  it('is one Tab stop: the open row, or the first row when none is open', () => {
    const { rerender } = render(<Queue />)
    expect(screen.getAllByRole('link').map((link) => link.getAttribute('tabindex'))).toEqual(['0', '-1', '-1'])
    rerender(<Queue current={1} />)
    expect(screen.getAllByRole('link').map((link) => link.getAttribute('tabindex'))).toEqual(['-1', '0', '-1'])
  })

  it('moves between rows with the arrow keys, Home and End', async () => {
    const user = userEvent.setup()
    render(<Queue />)
    await user.tab()
    expect(screen.getByRole('link', { name: 'Ana Weber' })).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('link', { name: 'Jonas Keller' })).toHaveFocus()
    await user.keyboard('{End}')
    expect(screen.getByRole('link', { name: 'Mira Schulz' })).toHaveFocus()
    await user.keyboard('{ArrowUp}{Home}')
    expect(screen.getByRole('link', { name: 'Ana Weber' })).toHaveFocus()
  })
})

