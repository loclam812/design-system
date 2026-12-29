import { Button, Card, CardDescription, CardFooter, CardHeader, CardTitle, CommandPaletteTrigger, Separator } from 'baseplate-ui'
import { ChevronLeft, ChevronRight, CircleCheck, CircleHelp, LayoutDashboard, Pencil, Plus, Search, Trash2, Users, X } from 'lucide-react'

// Overlays render through portals, so thumbnails draw them statically from library parts.
function Scrim({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`grid h-full w-full place-items-center rounded-md bg-scrim p-3 ${className}`}>{children}</div>
}

const panel = 'relative w-max min-w-64 gap-2 p-5 shadow-lg'

function CloseX() {
  return <Button variant="ghost" size="sm" iconOnly aria-label="Close" className="absolute end-3 top-3 text-fg-muted"><X aria-hidden /></Button>
}

export function DialogThumb() {
  return (
    <Scrim>
      <Card className={panel}>
        <CloseX />
        <CardHeader className="pe-8">
          <CardTitle className="text-h2">Edit visit</CardTitle>
          <CardDescription>Change the time or the doctor.</CardDescription>
        </CardHeader>
        <CardFooter className="justify-end"><Button size="sm" variant="outline">Cancel</Button><Button size="sm">Save</Button></CardFooter>
      </Card>
    </Scrim>
  )
}

export function AlertDialogThumb() {
  return (
    <Scrim>
      <Card className={panel}>
        <CardHeader>
          <CardTitle className="text-h2">Cancel appointment?</CardTitle>
          <CardDescription>This can't be undone.</CardDescription>
        </CardHeader>
        <CardFooter className="justify-end"><Button size="sm" variant="outline">Keep appointment</Button><Button size="sm" variant="danger">Cancel appointment</Button></CardFooter>
      </Card>
    </Scrim>
  )
}

export function SheetThumb() {
  return (
    <Scrim className="justify-items-end !p-0">
      <Card className="relative h-full w-44 gap-2 rounded-l-lg rounded-r-none border-y-0 border-r-0 p-3.5 shadow-lg">
        <CloseX />
        <CardHeader className="pe-8"><CardTitle>Anna Weber</CardTitle><CardDescription>34 · A123456789</CardDescription></CardHeader>
        <Separator />
        <p className="text-small text-fg-muted">Next visit Nov 24, 09:30</p>
        <Button size="sm" className="mt-auto">Edit record</Button>
      </Card>
    </Scrim>
  )
}

export function PopoverThumb() {
  return (
    <div className="grid justify-items-start gap-2">
      <Button variant="outline">Visit details</Button>
      <Card className="w-56 gap-2 p-3.5 shadow-md">
        <p className="text-body font-semibold">Visit on Nov 24</p>
        <p className="text-small text-fg-muted">10:30 with Dr. Nguyen.</p>
        <Button size="sm">Reschedule</Button>
      </Card>
    </div>
  )
}

export function TooltipThumb() {
  return (
    <div className="grid justify-items-center gap-2">
      <span className="rounded-sm bg-fg px-2 py-1 text-caption text-bg">Delete</span>
      <Button variant="ghost" iconOnly aria-label="Delete"><Trash2 /></Button>
    </div>
  )
}

export function DropdownMenuThumb() {
  const row = 'flex items-center gap-2 rounded-sm px-2 py-1.5 text-body'
  return (
    <Card className="w-[220px] gap-0.5 rounded-md p-1 shadow-md">
      <div className="px-2 py-1 text-[11px] uppercase tracking-[.06em] text-fg-muted">Appointment</div>
      <div className={`${row} bg-surface-2`}><Pencil className="size-4" />Edit</div>
      <div className={row}>Reschedule</div>
      <Separator className="my-1" />
      <div className={`${row} text-danger`}><Trash2 className="size-4" />Cancel appointment</div>
    </Card>
  )
}

export function ToasterThumb() {
  return (
    <div className="grid w-64 gap-2">
      <Card className="flex-row items-center gap-2.5 rounded-md p-3 text-small shadow-md">
        <CircleCheck className="size-4 text-success" />
        <div className="grid"><span className="font-semibold">Appointment saved</span><span className="text-small text-fg-muted">Anna Weber, Nov 24</span></div>
      </Card>
    </div>
  )
}

export function CommandPaletteThumb() {
  const row = 'flex items-center gap-2 rounded-sm px-2 py-1 text-small [&_svg]:size-3.5 [&_svg]:text-fg-muted'
  return (
    <div className="grid w-64 gap-2">
      <CommandPaletteTrigger tabIndex={-1} />
      <Card className="gap-0 overflow-hidden p-0 shadow-lg">
        <div className="flex items-center gap-2 border-b border-border px-3 py-2 text-small text-fg-muted"><Search className="size-3.5" />ord</div>
        <div className="grid gap-0.5 p-1.5">
          <span className="px-2 pt-1 text-caption text-fg-muted">Pages</span>
          <span className={`${row} bg-surface-2`}><LayoutDashboard />Orders</span>
          <span className={row}><Users />Customers</span>
          <span className="px-2 pt-1 text-caption text-fg-muted">Actions</span>
          <span className={row}><Plus />Create order</span>
        </div>
      </Card>
    </div>
  )
}


export function ContextualHelpThumb() {
  return (
    <div className="grid w-52 gap-2">
      <span className="flex items-center gap-1 text-small font-medium text-fg">Price (EUR) <CircleHelp aria-hidden className="size-4 text-fg-muted" /></span>
      <Card className="gap-1 rounded-md p-3 shadow-md">
        <span className="text-small font-semibold text-fg">Price</span>
        <span className="text-caption text-fg-muted">What customers pay, VAT included.</span>
      </Card>
    </div>
  )
}

export function LightboxThumb() {
  return (
    <Scrim>
      {/* The viewer's own slot gives the drawing its dark tokens. */}
      <div data-slot="lightbox-root" className="grid w-60 gap-2 rounded-md bg-bg p-2 text-fg">
        <Button variant="outline" size="sm" iconOnly aria-label="Close" className="justify-self-end rounded-full"><X aria-hidden="true" /></Button>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" iconOnly aria-label="Previous" className="rounded-full"><ChevronLeft aria-hidden="true" className="rtl:rotate-180" /></Button>
          <img src="/media/bench.svg" alt="" className="min-w-0 flex-1" />
          <Button variant="outline" size="sm" iconOnly aria-label="Next" className="rounded-full"><ChevronRight aria-hidden="true" className="rtl:rotate-180" /></Button>
        </div>
        <span className="justify-self-center rounded-full border border-border bg-surface px-2 text-caption">3 of 12</span>
        <p className="text-small">Reader on a table</p>
      </div>
    </Scrim>
  )
}
