import { render, screen } from '@testing-library/react'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Button,
  Calendar,
  Checkbox,
  DatePicker,
  RadioGroup,
  RadioGroupItem,
  SegmentedControl,
  SegmentedControlItem,
  Select,
  SelectTrigger,
  SelectValue,
  Switch,
  Tabs,
  TabsList,
  TabsTrigger,
} from '../index.js'

describe('cursor', () => {
  it('shows a pointer on every clickable control', () => {
    render(
      <>
        <Button>Save</Button>
        <Checkbox aria-label="Agree" />
        <Switch aria-label="Reminders" />
        <RadioGroup aria-label="Visit"><RadioGroupItem value="a" aria-label="In person" /></RadioGroup>
        <Tabs defaultValue="a"><TabsList><TabsTrigger value="a">Overview</TabsTrigger></TabsList></Tabs>
        <SegmentedControl aria-label="View" defaultValue="day"><SegmentedControlItem value="day">Day</SegmentedControlItem></SegmentedControl>
        <Accordion type="single" collapsible><AccordionItem value="a"><AccordionTrigger>Allergies</AccordionTrigger><AccordionContent>None</AccordionContent></AccordionItem></Accordion>
        <Select><SelectTrigger aria-label="Doctor"><SelectValue placeholder="Pick" /></SelectTrigger></Select>
        <DatePicker typed={false} aria-label="Date" />
        <DatePicker aria-label="Birthday" />
        <Calendar mode="single" />
      </>,
    )
    for (const control of [
      screen.getByRole('button', { name: 'Save' }),
      screen.getByRole('checkbox', { name: 'Agree' }),
      screen.getByRole('switch', { name: 'Reminders' }),
      screen.getByRole('radio', { name: 'In person' }),
      screen.getByRole('tab', { name: 'Overview' }),
      screen.getByRole('radio', { name: 'Day' }),
      screen.getByRole('button', { name: 'Allergies' }),
      screen.getByRole('combobox', { name: 'Doctor' }),
      screen.getByRole('combobox', { name: 'Date' }),
      screen.getByRole('button', { name: 'Open calendar Birthday' }),
      screen.getByRole('button', { name: /next month/i }),
    ]) {
      expect(control).toHaveClass('cursor-pointer')
    }
  })

  it('shows progress, not a ban, while a button is loading', () => {
    render(<Button loading>Save</Button>)
    const button = screen.getByRole('button', { name: 'Save' })
    expect(button).toHaveClass('aria-busy:cursor-progress')
    expect(button).not.toHaveClass('disabled:cursor-not-allowed')
  })
})
