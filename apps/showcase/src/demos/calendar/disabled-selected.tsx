import { Calendar } from 'baseplate-ui'

const locked = new Date(2026, 10, 20)

export default function DisabledSelected() {
  return <Calendar mode="single" defaultMonth={locked} selected={locked} disabled={locked} />
}
