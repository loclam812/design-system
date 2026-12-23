import { ToggleGroup, ToggleGroupItem } from 'baseplate-ui'

export default function DisabledSelected() {
  return (
    <ToggleGroup aria-label="Opening days, locked" defaultValue={['mon']} disabled>
      <ToggleGroupItem value="mon">Mon</ToggleGroupItem>
      <ToggleGroupItem value="tue">Tue</ToggleGroupItem>
    </ToggleGroup>
  )
}
