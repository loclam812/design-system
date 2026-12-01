import { Button, Popover, PopoverContent, PopoverTrigger } from 'design-system'

export default function VisitDetails() {
  return (
    <Popover>
      <PopoverTrigger asChild><Button variant="outline">Visit details</Button></PopoverTrigger>
      <PopoverContent className="w-64">
        <div className="grid gap-2.5 p-3.5">
          <h4 className="text-body font-semibold">Visit on Nov 24</h4>
          <p className="text-small text-fg-muted">10:30 with Dr. Linh Nguyen. Bring your insurance card.</p>
          <Button size="sm">Reschedule</Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
