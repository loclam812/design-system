import { Slider } from 'baseplate-ui'
import { useState } from 'react'

const moments = [
  { value: 20 }, { value: 72 }, { value: 160 }, { value: 190, end: 290 }, { value: 250, end: 330 }, { value: 275 }, { value: 430 },
]
const many = Array.from({ length: 40 }, (_, i) => ({ value: 8 + i * 13, end: i % 7 === 0 ? 30 + i * 13 : undefined }))

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
const spoken = (seconds: number) => `${Math.floor(seconds / 60)} minutes ${seconds % 60} seconds`

export default function Marks() {
  const [time, setTime] = useState(100)
  const [dense, setDense] = useState(200)
  const current = moments.findLast((moment) => moment.value <= time && (moment.end === undefined || time < moment.end))
  return (
    <div className="grid w-112 max-w-full gap-6">
      <div className="grid gap-1">
        <p className="text-small font-medium tabular-nums">{clock(time)} / {clock(526)}</p>
        <Slider
          aria-label="Position"
          aria-valuetext={spoken(time)}
          max={526}
          keyStep={5}
          cancelOnEscape
          marks={moments.map((moment) => ({ ...moment, current: moment === current }))}
          value={[time]}
          onValueChange={([next]) => setTime(next!)}
        />
      </div>
      <div className="grid w-64 max-w-full gap-1">
        <p className="text-small font-medium">Forty marks</p>
        <Slider aria-label="Position among forty marks" aria-valuetext={spoken(dense)} max={526} keyStep={5} cancelOnEscape marks={many} value={[dense]} onValueChange={([next]) => setDense(next!)} />
      </div>
    </div>
  )
}
