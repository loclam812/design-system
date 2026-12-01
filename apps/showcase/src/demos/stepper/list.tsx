import { Button, Stepper } from 'design-system'
import { useState } from 'react'

const steps = ['Personal details', 'Insurance', 'Review']

export default function List() {
  const [current, setCurrent] = useState(1)
  return (
    <div className="grid w-full max-w-xl gap-6">
      <Stepper steps={steps} current={current} onStepSelect={setCurrent} />
      <div className="flex gap-2">
        <Button variant="outline" disabled={current === 0} onClick={() => setCurrent(current - 1)}>Back</Button>
        <Button disabled={current === steps.length - 1} onClick={() => setCurrent(current + 1)}>Next</Button>
      </div>
    </div>
  )
}
