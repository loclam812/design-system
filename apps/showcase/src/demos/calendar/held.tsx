import { Calendar } from 'baseplate-ui'
import { useState } from 'react'

export default function Held() {
  const [held, setHeld] = useState<Date>()
  return (
    <div className="grid gap-2">
      <Calendar mode="single" defaultMonth={new Date(2026, 10, 1)} selected={held} onSelect={setHeld} disabled={held ?? false} />
      <p className="text-caption text-fg-muted">A picked day is held, so it becomes unavailable.</p>
    </div>
  )
}
