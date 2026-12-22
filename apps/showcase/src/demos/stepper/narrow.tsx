import { Stepper } from 'baseplate-ui'

export default function Narrow() {
  return (
    <div className="@container w-80 rounded-md border border-border p-4">
      <Stepper steps={['Personal details', 'Insurance', 'Review']} current={1} />
    </div>
  )
}
