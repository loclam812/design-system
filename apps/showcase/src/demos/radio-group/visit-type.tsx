import { RadioGroup, RadioGroupItem } from 'design-system'

export default function VisitType() {
  return (
    <RadioGroup aria-label="Visit type" defaultValue="clinic">
      <RadioGroupItem value="clinic" label="Clinic visit" description="Bring your insurance card." />
      <RadioGroupItem value="video" label="Video call" />
      <RadioGroupItem value="home" label="Home visit" description="Fully booked" disabled />
    </RadioGroup>
  )
}
