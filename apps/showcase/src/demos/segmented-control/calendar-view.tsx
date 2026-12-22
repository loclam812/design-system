import { SegmentedControl, SegmentedControlItem } from 'baseplate-ui'

export default function CalendarView() {
  return (
    <SegmentedControl aria-label="Calendar view" defaultValue="week">
      <SegmentedControlItem value="day">Day</SegmentedControlItem>
      <SegmentedControlItem value="week">Week</SegmentedControlItem>
      <SegmentedControlItem value="month">Month</SegmentedControlItem>
    </SegmentedControl>
  )
}
