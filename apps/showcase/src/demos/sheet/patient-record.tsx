import { Button, Sheet, SheetBody, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from 'design-system'

export default function PatientRecord() {
  return (
    <Sheet>
      <SheetTrigger asChild><Button variant="secondary">Open Anna Weber</Button></SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Anna Weber</SheetTitle>
          <SheetDescription>34 · Insurance A123456789</SheetDescription>
        </SheetHeader>
        <SheetBody>
          <dl className="grid grid-cols-[110px_1fr] gap-x-3 gap-y-2 text-body">
            <dt className="text-fg-muted">Next visit</dt><dd>Nov 24, 09:30</dd>
            <dt className="text-fg-muted">Doctor</dt><dd>Dr. Becker</dd>
            <dt className="text-fg-muted">Phone</dt><dd>+49 30 1234567</dd>
            <dt className="text-fg-muted">Allergies</dt><dd>Penicillin</dd>
          </dl>
        </SheetBody>
        <SheetFooter>
          <SheetClose asChild><Button variant="outline">Close</Button></SheetClose>
          <Button>Edit record</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
