import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { DirectionProvider } from '../lib/direction.js'
import { RadioGroup, RadioGroupItem } from './radio-group/radio-group.js'
import { SegmentedControl, SegmentedControlItem, ToggleGroup, ToggleGroupItem } from './segmented-control/segmented-control.js'
import { Slider } from './slider/slider.js'
import { Switch } from './switch/switch.js'
import { Tabs, TabsList, TabsTrigger } from './tabs/tabs.js'

beforeAll(() => {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
})

function Rtl({ children }: { children: ReactNode }) {
  return (
    <DirectionProvider dir="rtl">
      <div dir="rtl">{children}</div>
    </DirectionProvider>
  )
}

describe('Radix components in right-to-left', () => {
  it('Tabs: ArrowLeft moves to the next tab', async () => {
    render(
      <Rtl>
        <Tabs defaultValue="b">
          <TabsList aria-label="T">
            <TabsTrigger value="a">A</TabsTrigger>
            <TabsTrigger value="b">B</TabsTrigger>
            <TabsTrigger value="c">C</TabsTrigger>
          </TabsList>
        </Tabs>
      </Rtl>,
    )
    screen.getByRole('tab', { name: 'B' }).focus()
    await userEvent.keyboard('{ArrowLeft}')
    expect(screen.getByRole('tab', { name: 'C' })).toHaveFocus()
  })

  it('SegmentedControl: ArrowLeft moves to the next item', async () => {
    render(
      <Rtl>
        <SegmentedControl aria-label="V" defaultValue="b">
          <SegmentedControlItem value="a">A</SegmentedControlItem>
          <SegmentedControlItem value="b">B</SegmentedControlItem>
          <SegmentedControlItem value="c">C</SegmentedControlItem>
        </SegmentedControl>
      </Rtl>,
    )
    screen.getByRole('radio', { name: 'B' }).focus()
    await userEvent.keyboard('{ArrowLeft}')
    expect(screen.getByRole('radio', { name: 'C' })).toHaveFocus()
  })

  it('ToggleGroup: ArrowLeft moves to the next item', async () => {
    render(
      <Rtl>
        <ToggleGroup aria-label="V">
          <ToggleGroupItem value="a">A</ToggleGroupItem>
          <ToggleGroupItem value="b">B</ToggleGroupItem>
          <ToggleGroupItem value="c">C</ToggleGroupItem>
        </ToggleGroup>
      </Rtl>,
    )
    screen.getByRole('button', { name: 'B' }).focus()
    await userEvent.keyboard('{ArrowLeft}')
    expect(screen.getByRole('button', { name: 'C' })).toHaveFocus()
  })

  it('RadioGroup: ArrowLeft moves to the next item', async () => {
    render(
      <Rtl>
        <RadioGroup aria-label="R" defaultValue="b">
          <RadioGroupItem value="a" aria-label="A" />
          <RadioGroupItem value="b" aria-label="B" />
          <RadioGroupItem value="c" aria-label="C" />
        </RadioGroup>
      </Rtl>,
    )
    screen.getByRole('radio', { name: 'B' }).focus()
    await userEvent.keyboard('{ArrowLeft}')
    expect(screen.getByRole('radio', { name: 'C' })).toHaveFocus()
  })

  it('Slider: ArrowLeft raises the value', async () => {
    const onValueChange = vi.fn()
    render(
      <Rtl>
        <Slider aria-label="S" defaultValue={[30]} step={5} onValueChange={onValueChange} />
      </Rtl>,
    )
    screen.getByRole('slider', { name: 'S' }).focus()
    await userEvent.keyboard('{ArrowLeft}')
    expect(onValueChange).toHaveBeenCalledWith([35])
  })

  it('Switch: the thumb travels toward the end', () => {
    render(<Switch aria-label="On" />)
    const thumb = screen.getByRole('switch').querySelector('[data-slot=switch-thumb]')
    expect(thumb).toHaveClass('rtl:-translate-x-0.5', 'rtl:data-[state=checked]:-translate-x-[18px]')
  })
})
