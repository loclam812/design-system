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
    expect(container.querySelector('dl')).toHaveClass('grid-cols-4', '@max-[360px]:grid-cols-2', '@max-[160px]:grid-cols-1')
    expect(container.querySelector('dl')).not.toHaveClass('@max-[760px]:grid-cols-2')
    expect(container.querySelector('[data-slot="description-item"]')).toHaveClass('flex-col')
    expect(screen.getByText('Pulse')).toHaveClass('text-caption')
    const value = container.querySelector('dd')!
    expect(value).toHaveClass('text-h2')
    expect(value).toHaveTextContent('72')
    expect(screen.getByText('bpm')).toHaveClass('block')
  })

  it('shows a unit in the inline layout too', () => {
    const { container } = render(<DescriptionList><DescriptionItem label="Weight" unit="kg">70</DescriptionItem></DescriptionList>)
    expect(container.querySelector('dd')).toHaveTextContent('70 kg')
  })
})
