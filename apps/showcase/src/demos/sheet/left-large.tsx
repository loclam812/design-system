import { Button, Sheet, SheetBody, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from 'design-system'

export default function LeftLarge() {
  return (
    <Sheet>
      <SheetTrigger asChild><Button variant="secondary">Filters</Button></SheetTrigger>
      <SheetContent side="left" size="lg">
        <SheetHeader>
          <SheetTitle>Filters</SheetTitle>
          <SheetDescription>Narrow the appointment list.</SheetDescription>
        </SheetHeader>
        <SheetBody><p className="text-body text-fg-muted">Filter controls go here.</p></SheetBody>
        <SheetFooter>
          <SheetClose asChild><Button>Apply</Button></SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
