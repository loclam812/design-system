import { Slider } from 'design-system'
import { useState } from 'react'

export default function Duration() {
  const [value, setValue] = useState([30])
  return (
    <div className="grid w-72 gap-2">
      <label id="duration-label" className="text-small font-medium">Duration: {value[0]} min</label>
      <Slider aria-labelledby="duration-label" min={10} max={90} step={5} value={value} onValueChange={setValue} />
    </div>
  )
}
