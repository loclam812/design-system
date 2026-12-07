import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { DirectionProvider } from '../../lib/direction.js'
import { SegmentedControl, SegmentedControlItem, ToggleGroup, ToggleGroupItem } from './segmented-control.js'

describe('SegmentedControl', () => {
  it('cannot be emptied by clicking the active item', async () => {
    const onValueChange = vi.fn()
    render(
      <SegmentedControl aria-label="View" defaultValue="week" onValueChange={onValueChange}>
        <SegmentedControlItem value="day">Day</SegmentedControlItem>
        <SegmentedControlItem value="week">Week</SegmentedControlItem>
      </SegmentedControl>,
    )
    await userEvent.click(screen.getByRole('radio', { name: 'Week' }))
    expect(onValueChange).not.toHaveBeenCalled()
    expect(screen.getByRole('radio', { name: 'Week' })).toBeChecked()
  })

  it('switches to another item', async () => {
    const onValueChange = vi.fn()
    render(
      <SegmentedControl aria-label="View" defaultValue="week" onValueChange={onValueChange}>
        <SegmentedControlItem value="day">Day</SegmentedControlItem>
        <SegmentedControlItem value="week">Week</SegmentedControlItem>
      </SegmentedControl>,
    )
    await userEvent.click(screen.getByRole('radio', { name: 'Day' }))
    expect(onValueChange).toHaveBeenCalledWith('day')
    expect(screen.getByRole('radio', { name: 'Day' })).toBeChecked()
  })
})

describe('SegmentedControl in right-to-left', () => {
  it('anchors the thumb to the left edge, because it is moved by offsetLeft', () => {
    render(
      <DirectionProvider dir="rtl">
        <div dir="rtl">
          <SegmentedControl aria-label="View" defaultValue="day">
            <SegmentedControlItem value="day">Day</SegmentedControlItem>
            <SegmentedControlItem value="week">Week</SegmentedControlItem>
          </SegmentedControl>
        </div>
      </DirectionProvider>,
    )
    const thumb = document.querySelector('[data-slot=segmented-control-thumb]')
    expect(thumb).toHaveClass('left-0')
    expect(thumb).not.toHaveClass('start-0')
  })
})

describe('SegmentedControl modes', () => {
  it('follows a controlled value', async () => {
    function Controlled() {
      const [value, setValue] = useState('day')
      return (
        <>
          <button onClick={() => setValue('week')}>external</button>
          <SegmentedControl aria-label="View" value={value} onValueChange={setValue}>
            <SegmentedControlItem value="day">Day</SegmentedControlItem>
            <SegmentedControlItem value="week">Week</SegmentedControlItem>
          </SegmentedControl>
        </>
      )
    }
    render(<Controlled />)
    await userEvent.click(screen.getByRole('button', { name: 'external' }))
    expect(screen.getByRole('radio', { name: 'Week' })).toBeChecked()
    await userEvent.click(screen.getByRole('radio', { name: 'Week' }))
    expect(screen.getByRole('radio', { name: 'Week' })).toBeChecked()
  })

  it('does not select a disabled item', async () => {
    render(
      <SegmentedControl aria-label="View" defaultValue="day">
        <SegmentedControlItem value="day">Day</SegmentedControlItem>
        <SegmentedControlItem value="week" disabled>Week</SegmentedControlItem>
      </SegmentedControl>,
    )
    await userEvent.click(screen.getByRole('radio', { name: 'Week' }))
    expect(screen.getByRole('radio', { name: 'Day' })).toBeChecked()
  })
})

describe('ToggleGroup', () => {
  it('toggles items independently', async () => {
    render(
      <ToggleGroup aria-label="Opening days">
        <ToggleGroupItem value="mon">Mon</ToggleGroupItem>
        <ToggleGroupItem value="tue">Tue</ToggleGroupItem>
      </ToggleGroup>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Mon' }))
    await userEvent.click(screen.getByRole('button', { name: 'Tue' }))
    expect(screen.getByRole('button', { name: 'Mon' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Tue' })).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(screen.getByRole('button', { name: 'Mon' }))
    expect(screen.getByRole('button', { name: 'Mon' })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('button', { name: 'Tue' })).toHaveAttribute('aria-pressed', 'true')
  })
})

describe('ToggleGroup keyboard', () => {
  it('is a named toolbar with one Tab stop and arrow keys between buttons', async () => {
    const user = userEvent.setup()
    render(
      <ToggleGroup aria-label="Opening days">
        <ToggleGroupItem value="mon">Mon</ToggleGroupItem>
        <ToggleGroupItem value="tue">Tue</ToggleGroupItem>
      </ToggleGroup>,
    )
    expect(screen.getByRole('toolbar', { name: 'Opening days' })).toBeInTheDocument()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Mon' })).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('button', { name: 'Tue' })).toHaveFocus()
    await user.tab()
    expect(document.body).toHaveFocus()
  })
})

describe('SegmentedControl sliding thumb', () => {
  it('renders one decorative thumb and keeps the active item painted until the thumb is measured', () => {
    const { container } = render(
      <SegmentedControl aria-label="View" defaultValue="week">
        <SegmentedControlItem value="day">Day</SegmentedControlItem>
        <SegmentedControlItem value="week">Week</SegmentedControlItem>
      </SegmentedControl>,
    )
    const root = container.querySelector('[data-slot=segmented-control]')!
    const thumbs = root.querySelectorAll('[data-slot=segmented-control-thumb]')
    expect(thumbs).toHaveLength(1)
    expect(thumbs[0]).toHaveAttribute('aria-hidden', 'true')
    expect(root).not.toHaveAttribute('data-thumb-ready')
    expect(screen.getByRole('radio', { name: 'Week' })).toHaveClass('data-[state=on]:bg-surface')
    expect(thumbs[0]).toHaveClass('motion-reduce:transition-none')
  })

  it('forwards a consumer ref and still measures the thumb', () => {
    const widths = vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(40)
    const ref = { current: null as HTMLDivElement | null }
    const { container } = render(
      <SegmentedControl ref={ref} aria-label="View" defaultValue="week">
        <SegmentedControlItem value="day">Day</SegmentedControlItem>
        <SegmentedControlItem value="week">Week</SegmentedControlItem>
      </SegmentedControl>,
    )
    expect(ref.current).toBe(container.querySelector('[data-slot=segmented-control]'))
    expect(ref.current).toHaveAttribute('data-thumb-ready')
    widths.mockRestore()
  })

  it('places the thumb without a slide, then animates later moves', async () => {
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(40)
    const { container } = render(
      <SegmentedControl aria-label="View" defaultValue="week">
        <SegmentedControlItem value="day">Day</SegmentedControlItem>
        <SegmentedControlItem value="week">Week</SegmentedControlItem>
      </SegmentedControl>,
    )
    const thumb = container.querySelector('[data-slot=segmented-control-thumb]')!
    expect(thumb.className).not.toContain('transition-[transform,width,height]')
    await act(() => new Promise((resolve) => requestAnimationFrame(() => resolve(undefined))))
    expect(thumb.className).toContain('transition-[transform,width,height]')
    vi.restoreAllMocks()
  })
})


describe('SegmentedControl keyboard', () => {
  it('is one Tab stop; arrows move focus, Space selects and a disabled item is skipped', async () => {
    const onValueChange = vi.fn()
    render(
      <SegmentedControl aria-label="View" defaultValue="day" onValueChange={onValueChange}>
        <SegmentedControlItem value="day">Day</SegmentedControlItem>
        <SegmentedControlItem value="week" disabled>Week</SegmentedControlItem>
        <SegmentedControlItem value="month">Month</SegmentedControlItem>
      </SegmentedControl>,
    )
    expect(screen.getByRole('radiogroup', { name: 'View' })).toBeInTheDocument()
    await userEvent.tab()
    expect(screen.getByRole('radio', { name: 'Day' })).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByRole('radio', { name: 'Month' })).toHaveFocus()
    expect(onValueChange).not.toHaveBeenCalled()
    await userEvent.keyboard(' ')
    expect(onValueChange).toHaveBeenCalledWith('month')
    await userEvent.tab()
    expect(document.body).toHaveFocus()
  })
})
