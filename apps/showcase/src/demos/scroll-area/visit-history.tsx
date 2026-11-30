import { ScrollArea } from 'design-system'

const visits = Array.from({ length: 20 }, (_, i) => ({ id: i, label: `Visit ${20 - i}`, date: `${String((i % 28) + 1).padStart(2, '0')} Oct 2026` }))

export default function VisitHistory() {
  return (
    <ScrollArea aria-label="Visit history" className="max-h-42 max-w-sm">
      <ul>
        {visits.map((v) => (
          <li key={v.id} className="flex justify-between gap-3 border-b border-border px-3 py-2 text-body last:border-b-0">
            {v.label}<span className="whitespace-nowrap tabular-nums text-fg-muted">{v.date}</span>
          </li>
        ))}
      </ul>
    </ScrollArea>
  )
}
