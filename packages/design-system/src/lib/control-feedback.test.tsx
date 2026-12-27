import { render, screen } from '@testing-library/react'
import { AppShell, SideNav, SideNavItem } from '../components/app-shell/app-shell.js'
import { Button } from '../components/button/button.js'
import { Calendar } from '../components/calendar/calendar.js'
import { Checkbox } from '../components/checkbox/checkbox.js'
import { Combobox } from '../components/combobox/combobox.js'
import { Input, Textarea } from '../components/input/input.js'
import { MultiSelect } from '../components/multi-select/multi-select.js'
import { RadioGroup, RadioGroupItem } from '../components/radio-group/radio-group.js'
import { Select, SelectTrigger, SelectValue } from '../components/select/select.js'
import { Slider } from '../components/slider/slider.js'
import { Switch } from '../components/switch/switch.js'
import { Table, TableBody, TableCell, TableRow } from '../components/table/table.js'
import { Tabs, TabsList, TabsTrigger } from '../components/tabs/tabs.js'

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
})

// Hover sits in :where() so an invalid, focused or open field keeps its own border.
const fieldHover = '[&:where(:enabled:not(:read-only):hover)]:border-fg-muted'
const triggerHover = '[&:where(:enabled:hover)]:border-fg-muted'

describe('control feedback', () => {
  it('strengthens the border of text fields and triggers on hover, without beating invalid or focus', () => {
    render(
      <>
        <Input aria-label="Name" />
        <Textarea aria-label="Note" />
        <Select><SelectTrigger aria-label="Status"><SelectValue placeholder="Status" /></SelectTrigger></Select>
        <Combobox aria-label="Owner" options={[]} />
        <MultiSelect aria-label="Tags" options={[]} />
      </>,
    )
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveClass(fieldHover)
    expect(screen.getByRole('textbox', { name: 'Note' })).toHaveClass(fieldHover)
    for (const name of ['Status', /Owner/, /Tags/]) expect(screen.getByRole('combobox', { name })).toHaveClass(triggerHover)
  })

  it('gives a read-only field its own look, apart from enabled and disabled', () => {
    render(<Input aria-label="Order ID" readOnly defaultValue="ORD-1021" />)
    const field = screen.getByRole('textbox', { name: 'Order ID' })
    // A disabled input matches :read-only too, so the read-only look is for enabled fields only.
    expect(field).toHaveClass('enabled:read-only:border-dashed', 'enabled:read-only:bg-transparent')
    expect(field).not.toHaveClass('read-only:border-dashed')
  })

  it('fills checkboxes, radios and switches on hover and press, by their state', () => {
    render(
      <>
        <Checkbox aria-label="Agree" />
        <RadioGroup aria-label="Plan"><RadioGroupItem value="a" aria-label="Basic" /></RadioGroup>
        <Switch aria-label="Reminders" />
      </>,
    )
    const fills = [
      'enabled:hover:data-[state=unchecked]:bg-surface-2',
      'enabled:hover:data-[state=checked]:bg-primary-hover',
      'enabled:active:data-[state=unchecked]:bg-surface-3',
      'enabled:active:data-[state=checked]:bg-primary-press',
    ]
    expect(screen.getByRole('checkbox', { name: 'Agree' })).toHaveClass(...fills, 'enabled:hover:data-[state=indeterminate]:bg-primary-hover')
    expect(screen.getByRole('radio', { name: 'Basic' })).toHaveClass(...fills)
    expect(screen.getByRole('switch', { name: 'Reminders' })).toHaveClass(
      'enabled:not-aria-busy:hover:data-[state=unchecked]:border-fg-muted',
      'enabled:not-aria-busy:hover:data-[state=checked]:bg-primary-hover',
      'enabled:not-aria-busy:active:data-[state=unchecked]:bg-border',
      'enabled:not-aria-busy:active:data-[state=checked]:bg-primary-press',
    )
  })

  it('tints the slider thumb on hover and fills it while dragged', () => {
    render(<Slider aria-label="Duration" defaultValue={[30]} />)
    expect(screen.getByRole('slider', { name: 'Duration' })).toHaveClass('not-data-[disabled]:hover:bg-primary-soft', 'not-data-[disabled]:active:bg-primary')
  })

  it('fills buttons, tabs, calendar days and side navigation while pressed', () => {
    render(
      <>
        <Button variant="ghost">Previous</Button>
        <Button variant="outline">Cancel</Button>
        <Tabs defaultValue="a"><TabsList aria-label="Views"><TabsTrigger value="a">Overview</TabsTrigger></TabsList></Tabs>
        <AppShell appBar={<div />} nav={<SideNav><SideNavItem href="#today">Today</SideNavItem></SideNav>}>Content</AppShell>
      </>,
    )
    expect(screen.getByRole('button', { name: 'Previous' })).toHaveClass('not-disabled:not-aria-busy:active:bg-surface-3')
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveClass('not-disabled:not-aria-busy:active:bg-surface-3')
    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveClass('enabled:active:bg-surface-2')
    expect(screen.getAllByRole('link', { name: 'Today' })[0]).toHaveClass('active:bg-surface-3', 'transition-colors')
  })

  it('fills a calendar day while pressed, the selected one in its pressed primary', () => {
    render(<Calendar mode="single" selected={new Date(2026, 11, 2)} month={new Date(2026, 11, 1)} />)
    const day = screen.getAllByRole('button', { name: /December 3/ })[0]
    expect(day).toHaveClass('enabled:active:bg-surface-3')
    expect(document.querySelector('[data-selected] > button')!.parentElement).toHaveClass('[&>button]:enabled:active:bg-primary-press')
  })

  it('fades table row hover with the interaction duration', () => {
    render(<Table aria-label="Orders"><TableBody><TableRow><TableCell>ORD-1021</TableCell></TableRow></TableBody></Table>)
    expect(screen.getByRole('row')).toHaveClass('hover:bg-surface-2', 'transition-colors')
  })
})
