import { Slider } from 'baseplate-ui'

export default function Disabled() {
  return <div className="w-72"><Slider aria-label="Duration" defaultValue={[30]} disabled /></div>
}
