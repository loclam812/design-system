import { Textarea } from 'design-system'

export default function MultiLine() {
  return (
    <div className="w-72">
      <Textarea aria-label="Notes for the doctor" placeholder="Symptoms, current medication…" />
    </div>
  )
}
