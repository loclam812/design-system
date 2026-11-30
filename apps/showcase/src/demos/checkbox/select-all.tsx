import { Checkbox } from 'design-system'
import { useState } from 'react'

const days = ['Monday', 'Tuesday', 'Wednesday']

export default function SelectAll() {
  const [selected, setSelected] = useState<string[]>(['Monday'])
  const all = selected.length === days.length
  return (
    <div className="grid gap-3">
      <Checkbox
        label="Opening days"
        checked={all ? true : selected.length ? 'indeterminate' : false}
        onCheckedChange={(next) => setSelected(next === true ? days : [])}
      />
      {days.map((day) => (
        <Checkbox
          key={day}
          label={day}
          className="ml-6"
          checked={selected.includes(day)}
          onCheckedChange={(next) => setSelected(next ? [...selected, day] : selected.filter((d) => d !== day))}
        />
      ))}
    </div>
  )
}
