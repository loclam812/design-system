import { DateRangePicker } from 'design-system'
import { useState } from 'react'

type DateRange = { from: Date | undefined; to?: Date | undefined }

const today = new Date()
const day = (offset: number) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset)

const presets = [
  { label: 'Today', range: { from: day(0), to: day(0) } },
  { label: 'Last 7 days', range: { from: day(-6), to: day(0) } },
  { label: 'This month', range: { from: new Date(today.getFullYear(), today.getMonth(), 1), to: new Date(today.getFullYear(), today.getMonth() + 1, 0) } },
]

export default function WithPresets() {
  const [value, setValue] = useState<DateRange | undefined>(presets[1]?.range)
  return (
    <div className="w-80">
      <DateRangePicker aria-label="Report period" presets={presets} value={value} onValueChange={setValue} />
    </div>
  )
}
