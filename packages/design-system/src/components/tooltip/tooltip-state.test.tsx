import { render, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import { describe, expect, it } from 'vitest'
import {
  Checkbox, RadioGroup, RadioGroupItem, SegmentedControl, SegmentedControlItem, Switch, Tabs, TabsList, TabsTrigger,
  ToggleGroup, ToggleGroupItem, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger,
} from '../../index.js'

const withTooltip = (control: ReactElement) => (
  <Tooltip>
    <TooltipTrigger asChild>{control}</TooltipTrigger>
    <TooltipContent>Hint</TooltipContent>
  </Tooltip>
)

describe('a control inside a TooltipTrigger', () => {
  it.each([
    ['switch', 'checked', withTooltip(<Switch defaultChecked aria-label="Control" />)],
    ['checkbox', 'checked', withTooltip(<Checkbox defaultChecked aria-label="Control" />)],
    ['radio', 'checked', <RadioGroup aria-label="Group" defaultValue="a">{withTooltip(<RadioGroupItem value="a" aria-label="Control" />)}</RadioGroup>],
    ['tab', 'active', <Tabs defaultValue="a"><TabsList>{withTooltip(<TabsTrigger value="a">Control</TabsTrigger>)}</TabsList></Tabs>],
    ['button', 'on', <ToggleGroup aria-label="Group" defaultValue={['a']}>{withTooltip(<ToggleGroupItem value="a">Control</ToggleGroupItem>)}</ToggleGroup>],
    ['radio', 'on', <SegmentedControl aria-label="Group" defaultValue="a">{withTooltip(<SegmentedControlItem value="a">Control</SegmentedControlItem>)}</SegmentedControl>],
  ])('keeps the state of a %s (%s), which draws its look', (role, state, ui) => {
    render(<TooltipProvider>{ui}</TooltipProvider>)
    expect(screen.getByRole(role, { name: 'Control' })).toHaveAttribute('data-state', state)
  })
})
