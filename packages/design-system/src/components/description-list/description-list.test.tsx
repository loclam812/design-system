import { render, screen } from '@testing-library/react'
import { DescriptionItem, DescriptionList } from './description-list.js'

describe('DescriptionList', () => {
  it('renders a dl with one div per term and value pair', () => {
    const { container } = render(
      <DescriptionList>
        <DescriptionItem label="Date of birth">12.03.1985</DescriptionItem>
        <DescriptionItem label="Doctor">Dr. Weber</DescriptionItem>
      </DescriptionList>,
    )
    const list = container.querySelector('dl')!
    expect(list).toHaveAttribute('data-slot', 'description-list')
    expect(list.children).toHaveLength(2)
    const first = list.children[0]!
    expect(first.tagName).toBe('DIV')
    expect(first.querySelector('dt')).toHaveTextContent('Date of birth')
    expect(first.querySelector('dd')).toHaveTextContent('12.03.1985')
    expect(screen.getByText('Dr. Weber').tagName).toBe('DD')
  })

  it('defaults to one column and sets the grid for each column count', () => {
    const { container, rerender } = render(<DescriptionList><DescriptionItem label="A">1</DescriptionItem></DescriptionList>)
    const list = container.querySelector('dl')!
    expect(list).toHaveClass('grid-cols-1')
    rerender(<DescriptionList columns={2}><DescriptionItem label="A">1</DescriptionItem></DescriptionList>)
    expect(list).toHaveClass('grid-cols-2')
    rerender(<DescriptionList columns={3}><DescriptionItem label="A">1</DescriptionItem></DescriptionList>)
    expect(list).toHaveClass('grid-cols-3')
    rerender(<DescriptionList columns={4}><DescriptionItem label="A">1</DescriptionItem></DescriptionList>)
    expect(list).toHaveClass('grid-cols-4')
  })

  it('collapses columns by its own width, with its own container wrapper', () => {
    const { container } = render(<DescriptionList columns={4}><DescriptionItem label="A">1</DescriptionItem></DescriptionList>)
    const dl = container.querySelector('dl')!
    expect(dl).toHaveClass('@max-[760px]:grid-cols-2', '@max-[480px]:grid-cols-1')
    expect(dl.parentElement).toHaveClass('@container')
  })

  it('puts className on the wrapper', () => {
    const { container } = render(<DescriptionList className="mt-4" />)
    expect(container.firstElementChild).toHaveClass('mt-4', '@container')
  })

  it('keeps labels whole and wraps long values', () => {
    render(<DescriptionList><DescriptionItem label="Email">very.long.address@example-clinic.example.com</DescriptionItem></DescriptionList>)
    expect(screen.getByText('Email')).toHaveClass('shrink-0')
    expect(screen.getByText(/very\.long/)).toHaveClass('wrap-anywhere', 'min-w-0')
  })

  it('stacks a small label above a large value with an optional unit', () => {
    const { container } = render(
      <DescriptionList layout="stacked" columns={4}>
        <DescriptionItem label="Pulse" unit="bpm">72</DescriptionItem>
      </DescriptionList>,
    )
    expect(container.querySelector('dl')).toHaveAttribute('data-layout', 'stacked')
    expect(container.querySelector('dl')).toHaveClass('grid-cols-4', '@max-[686px]:grid-cols-2', '@max-[290px]:grid-cols-1')
    expect(container.querySelector('dl')).not.toHaveClass('@max-[760px]:grid-cols-2')
    expect(container.querySelector('[data-slot="description-item"]')).toHaveClass('flex-col')
    expect(screen.getByText('Pulse')).toHaveClass('text-caption')
    const value = container.querySelector('dd')!
    expect(value).toHaveClass('text-h2')
    expect(value).toHaveTextContent('72')
    expect(value.textContent).toContain('72\u00a0bpm')
    expect(screen.getByText('bpm', { exact: false })).not.toHaveClass('block')
  })

  it('shows a unit in the inline layout too', () => {
    const { container } = render(<DescriptionList><DescriptionItem label="Weight" unit="kg">70</DescriptionItem></DescriptionList>)
    expect(container.querySelector('dd')).toHaveTextContent('70 kg')
  })
})

describe('DescriptionItem change and action', () => {
  it('colours a change by the tone the product gives, never by its direction', () => {
    render(
      <DescriptionList layout="stacked" columns={2}>
        <DescriptionItem label="No-shows" change="3 from last week" trend="up" tone="bad">5</DescriptionItem>
        <DescriptionItem label="Waiting time" change="4 min from last week" trend="down" tone="good">12</DescriptionItem>
        <DescriptionItem label="Appointments" change="same as last Monday">14</DescriptionItem>
      </DescriptionList>,
    )
    const change = (label: string) => screen.getByText(label).closest('[data-slot=description-item]')!.querySelector('[data-slot=description-change]')!
    expect(change('No-shows')).toHaveClass('text-danger-soft-fg')
    expect(change('No-shows')).toHaveClass('text-small')
    expect(change('Waiting time')).toHaveClass('text-success-soft-fg')
    expect(change('Appointments')).toHaveClass('text-fg-muted')
  })

  it('says the direction in words and hides the arrow from screen readers', () => {
    render(
      <DescriptionList layout="stacked">
        <DescriptionItem label="No-shows" change="3 from last week" trend="up" tone="bad">5</DescriptionItem>
      </DescriptionList>,
    )
    const change = document.querySelector('[data-slot=description-change]')!
    expect(change).toHaveTextContent('up 3 from last week, worse')
    expect(change.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    expect(change.closest('dd')).toBeInTheDocument()
  })

  it('puts the action under the value, inside the item', () => {
    render(
      <DescriptionList layout="stacked">
        <DescriptionItem label="Waiting now" action={<a href="/queue">Open the queue</a>}>3</DescriptionItem>
      </DescriptionList>,
    )
    const link = screen.getByRole('link', { name: 'Open the queue' })
    expect(link.closest('[data-slot=description-action]')).toBeInTheDocument()
    expect(link.closest('[data-slot=description-item]')).toHaveTextContent('Waiting now3Open the queue')
  })

  it('says good or bad news in words, and leaves a neutral change unjudged', () => {
    render(
      <DescriptionList layout="stacked">
        <DescriptionItem label="Waiting time" change="4 min from last week" trend="down" tone="good">12</DescriptionItem>
        <DescriptionItem label="Appointments" change="2 from last Monday" trend="up">14</DescriptionItem>
      </DescriptionList>,
    )
    const [good, neutral] = document.querySelectorAll('[data-slot=description-change]')
    expect(good).toHaveTextContent('down 4 min from last week, better')
    expect(neutral).toHaveTextContent(/^up 2 from last Monday$/)
  })

  it('aligns the change with the value in the inline layout', () => {
    render(<DescriptionList><DescriptionItem label="No-shows" change="3 from last week">5</DescriptionItem></DescriptionList>)
    expect(document.querySelector('[data-slot=description-change]')).toHaveClass('justify-end')
  })

  it('shows a change of 0 as a change line', () => {
    render(<DescriptionList layout="stacked"><DescriptionItem label="No-shows" change={0}>5</DescriptionItem></DescriptionList>)
    expect(document.querySelector('[data-slot=description-change]')).toHaveTextContent('0')
  })

  it('shows a chart under the value and its change, before the action', () => {
    render(
      <DescriptionList layout="stacked">
        <DescriptionItem label="Revenue" change="12% from last month" chart={<svg data-testid="spark" />} action={<a href="#r">Open revenue</a>}>€ 48.2k</DescriptionItem>
      </DescriptionList>,
    )
    const chart = document.querySelector('[data-slot=description-chart]')
    expect(chart).toContainElement(screen.getByTestId('spark'))
    expect(document.querySelector('[data-slot=description-change]')!.compareDocumentPosition(chart!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(chart!.compareDocumentPosition(document.querySelector('[data-slot=description-action]')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
})

describe('DescriptionItem labels', () => {
  it('reads the trend and the tone in the given words', () => {
    render(
      <DescriptionList layout="stacked">
        <DescriptionItem label="Umsatz" change="3 zur Vorwoche" trend="up" tone="good" labels={{ up: 'gestiegen ', down: 'gesunken ', better: ', besser', worse: ', schlechter' }}>
          12
        </DescriptionItem>
      </DescriptionList>,
    )
    const change = document.querySelector('[data-slot=description-change]')!
    expect(change).toHaveTextContent('gestiegen 3 zur Vorwoche, besser')
  })

  it('reads a fall and a worse change in the given words', () => {
    render(
      <DescriptionList layout="stacked">
        <DescriptionItem label="Wartezeit" change="4 Min. zur Vorwoche" trend="down" tone="bad" labels={{ down: 'gesunken ', worse: ', schlechter' }}>
          18
        </DescriptionItem>
      </DescriptionList>,
    )
    expect(document.querySelector('[data-slot=description-change]')).toHaveTextContent('gesunken 4 Min. zur Vorwoche, schlechter')
  })
})
