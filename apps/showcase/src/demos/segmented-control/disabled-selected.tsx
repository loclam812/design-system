import { SegmentedControl, SegmentedControlItem } from 'baseplate-ui'

export default function DisabledSelected() {
  return (
    <SegmentedControl aria-label="Calendar view, locked" defaultValue="week" disabled>
      <SegmentedControlItem value="day">Day</SegmentedControlItem>
      <SegmentedControlItem value="week">Week</SegmentedControlItem>
    </SegmentedControl>
  )
}
