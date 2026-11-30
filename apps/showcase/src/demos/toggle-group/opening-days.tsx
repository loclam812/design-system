import { ToggleGroup, ToggleGroupItem } from 'design-system'

export default function OpeningDays() {
  return (
    <ToggleGroup aria-label="Opening days" defaultValue={['mon', 'tue']}>
      <ToggleGroupItem value="mon">Mon</ToggleGroupItem>
      <ToggleGroupItem value="tue">Tue</ToggleGroupItem>
      <ToggleGroupItem value="wed">Wed</ToggleGroupItem>
      <ToggleGroupItem value="thu" disabled>Thu</ToggleGroupItem>
    </ToggleGroup>
  )
}
