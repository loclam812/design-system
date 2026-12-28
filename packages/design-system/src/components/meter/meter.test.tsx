import { render, screen } from '@testing-library/react'
import { Meter, type MeterProps } from './meter.js'

const meter = (props: Partial<MeterProps> = {}) => <Meter {...({ label: 'Slots booked', value: 33, max: 64, locale: 'en-US', ...props } as MeterProps)} />
const spoken = () => screen.getByRole('meter', { name: 'Slots booked' }).getAttribute('aria-valuetext')
const fill = (container: HTMLElement) => container.querySelector('[data-slot=meter-fill]')
const rail = (container: HTMLElement) => container.querySelector('[data-slot=meter-rail]')
const line = (container: HTMLElement) => container.querySelector('[data-slot=meter-line]')

describe('Meter', () => {
  it('is read once as a meter: name, percentage, amount and verdict', () => {
    render(meter({ detail: '33 of 64', verdict: { tone: 'bad', text: 'Below target' } }))
    const element = screen.getByRole('meter', { name: 'Slots booked' })
    expect(element).toHaveAttribute('aria-valuemin', '0')
    expect(element).toHaveAttribute('aria-valuemax', '64')
    expect(element).toHaveAttribute('aria-valuenow', '33')
    expect(spoken()).toBe('52%, 33 of 64, Below target')
    for (const text of ['Slots booked', '52%', '33 of 64', 'Below target']) expect(screen.getByText(text)).toBeInTheDocument()
  })

  it('takes its name from the heading that names it, without a label of its own', () => {
    render(
      <>
        <h3 id="storage">Storage used</h3>
        <Meter aria-labelledby="storage" value={7} max={10} detail="7 of 10 GB" locale="en-US" />
      </>,
    )
    expect(screen.getByRole('meter', { name: 'Storage used' })).toHaveAttribute('aria-valuetext', '70%, 7 of 10 GB')
  })

  it.each([
    [0, 300, '0%'],
    [1, 300, '<1%'],
    [299, 300, '>99%'],
    [300, 300, '100%'],
    [301, 300, '>100%'],
    [70, 64, '109%'],
    [-4, 64, '0%'],
  ])('says %s of %s as %s', (value, max, text) => {
    render(meter({ value, max }))
    expect(spoken()).toBe(text)
    expect(screen.getByText(text)).toBeInTheDocument()
  })

  it('holds the number at the maximum over the limit, while the text does not', () => {
    render(meter({ value: 70, detail: '70 of 64' }))
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '64')
    expect(spoken()).toBe('109%, 70 of 64')
  })

  it('keeps a fill and a gap at least as wide as the bar is high, and draws an empty fill for zero', () => {
    const { container, rerender } = render(meter({ value: 1, max: 300 }))
    expect(fill(container)!.getAttribute('style')).toContain('clamp(6px,')
    rerender(meter({ value: 0 }))
    expect(rail(container)).not.toBeNull()
    expect(fill(container)!.getAttribute('style')).toBe('width: 0px;')
    rerender(meter({ value: 70 }))
    expect(fill(container)).toHaveStyle({ width: '100%' })
  })

  it.each([['good', 'lucide-check'], ['bad', 'lucide-triangle-alert']] as const)('marks %s news with its own icon', (tone, icon) => {
    const { container } = render(meter({ verdict: { tone, text: 'Target' } }))
    expect(container.querySelector('[data-slot=meter-verdict] svg')).toHaveClass(icon)
  })

  it('breaks a label word wider than the column with a hyphen', () => {
    render(meter())
    expect(screen.getByText('Slots booked')).toHaveClass('wrap-break-word', 'hyphens-auto')
  })

  it('does not compile with an undefined label', () => {
    // @ts-expect-error a meter must have a name
    render(<Meter label={undefined} value={3} />)
  })

  it('writes the percentage as the locale does', () => {
    render(meter({ locale: 'de-DE' }))
    expect(spoken()).toBe('52\u00a0%')
  })

  it.each([[{ value: null }], [{ value: undefined }], [{ value: Number.NaN }], [{ max: 0 }]])('is plain text with a dash and a dashed line for %o', (props) => {
    const { container } = render(meter({ reason: 'Not enough data', detail: '33 of 64', ...props }))
    expect(screen.queryByRole('meter')).toBeNull()
    expect(screen.getByText('–')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByText('Not enough data')).toBeInTheDocument()
    expect(screen.queryByText('33 of 64')).toBeNull()
    expect(rail(container)).toBeNull()
    expect(line(container)).not.toBeNull()
  })

  it('gives a reason of its own when the product gives none', () => {
    const { rerender } = render(meter({ value: null }))
    expect(screen.getByText('No data')).toBeInTheDocument()
    rerender(meter({ value: null, labels: { unknown: 'Keine Daten' } }))
    expect(screen.getByText('Keine Daten')).toBeInTheDocument()
  })

  it('keeps the number of a value that is not reliable, with the reason and no bar or verdict', () => {
    const { container } = render(meter({ value: 1, max: 2, reason: 'Only 2 orders', verdict: { tone: 'bad', text: 'Below target' } }))
    expect(screen.queryByRole('meter')).toBeNull()
    expect(screen.getByText('50%')).toBeInTheDocument()
    expect(screen.getByText('Only 2 orders')).toBeInTheDocument()
    expect(screen.queryByText('Below target')).toBeNull()
    expect(line(container)).not.toBeNull()
  })

  it('puts no name on plain text', () => {
    const { container } = render(<Meter aria-labelledby="storage" value={null} />)
    expect(container.querySelector('[aria-labelledby]')).toBeNull()
  })
})

describe('Meter transitions', () => {
  it('goes from loading to a value, drawn at its length', () => {
    const { container, rerender } = render(meter({ loading: true }))
    expect(screen.queryByRole('meter')).toBeNull()
    expect(screen.getByText('Slots booked')).toBeInTheDocument()
    expect(screen.queryByText('52%')).toBeNull()
    expect(container.querySelectorAll('[data-slot=skeleton]')).toHaveLength(2)
    rerender(meter())
    expect(spoken()).toBe('52%')
    expect(fill(container)!.getAttribute('style')).toContain('51.5625%')
    expect(container.querySelector('[data-slot=skeleton]')).toBeNull()
  })

  it('goes from loading to unknown or not reliable', () => {
    const { rerender } = render(meter({ loading: true }))
    rerender(meter({ value: null, reason: 'No slots today' }))
    expect(screen.getByText('No slots today')).toBeInTheDocument()
    rerender(meter({ loading: true }))
    rerender(meter({ reason: 'Only 2 orders' }))
    expect(screen.getByText('Only 2 orders')).toBeInTheDocument()
    expect(screen.queryByRole('meter')).toBeNull()
  })

  it('moves the same fill when the value changes, at once under reduced motion', () => {
    const { container, rerender } = render(meter())
    const before = fill(container)
    expect(before).toHaveClass('transition-[width]', 'motion-reduce:transition-none')
    rerender(meter({ value: 40 }))
    expect(fill(container)).toBe(before)
    expect(spoken()).toBe('63%')
    rerender(meter({ value: 16 }))
    expect(spoken()).toBe('25%')
  })

  it('reaches zero, full and over the limit, and comes back', () => {
    const { rerender } = render(meter())
    for (const [value, text] of [[0, '0%'], [64, '100%'], [70, '109%'], [33, '52%']] as const) {
      rerender(meter({ value }))
      expect(spoken()).toBe(text)
    }
  })

  it('takes and drops the product’s verdict', () => {
    const { rerender } = render(meter())
    rerender(meter({ verdict: { tone: 'good', text: 'On target' } }))
    expect(spoken()).toBe('52%, On target')
    rerender(meter({ verdict: { tone: 'bad', text: 'Below target' } }))
    expect(spoken()).toBe('52%, Below target')
    rerender(meter())
    expect(spoken()).toBe('52%')
  })

  it('goes to unknown when the data goes or the whole becomes 0, and back when enough arrives', () => {
    const { rerender } = render(meter())
    for (const gone of [{ value: null }, { max: 0 }]) {
      rerender(meter(gone))
      expect(screen.queryByRole('meter')).toBeNull()
      expect(screen.getByText('–')).toBeInTheDocument()
      rerender(meter({ value: 1, max: 2, reason: 'Only 2 orders' }))
      expect(screen.getByText('50%')).toBeInTheDocument()
      rerender(meter(gone))
      expect(screen.queryByText('50%')).toBeNull()
      rerender(meter())
      expect(spoken()).toBe('52%')
    }
    rerender(meter({ reason: 'Only 2 orders' }))
    rerender(meter())
    expect(spoken()).toBe('52%')
  })
})
