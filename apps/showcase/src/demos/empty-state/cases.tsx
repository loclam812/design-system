import { Button, EmptyState } from 'design-system'
import { CalendarDays, Lock, Plus, Search } from 'lucide-react'

export default function Cases() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <EmptyState
        icon={<CalendarDays />}
        title="No appointments yet"
        description="Appointments booked for this patient appear here."
        action={<Button size="sm"><Plus />Book appointment</Button>}
      />
      <EmptyState
        icon={<Search />}
        title="No patients match “Webr”"
        description="Check the spelling, or search by insurance number."
        action={<Button size="sm" variant="outline">Clear search</Button>}
      />
      <EmptyState icon={<Lock />} title="You can't view lab results" description="Ask a practice admin for the “Lab results” permission." />
    </div>
  )
}
