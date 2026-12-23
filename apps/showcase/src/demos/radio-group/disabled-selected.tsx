import { RadioGroup, RadioGroupItem } from 'baseplate-ui'

export default function DisabledSelected() {
  return (
    <RadioGroup aria-label="Visit type, locked" defaultValue="video" disabled>
      <RadioGroupItem value="clinic" label="Clinic visit, locked" />
      <RadioGroupItem value="video" label="Video call, locked" />
    </RadioGroup>
  )
}
