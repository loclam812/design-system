import { Button, DescriptionItem, DescriptionList, Sheet, SheetBody, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from 'baseplate-ui'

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
          <DescriptionList>
            <DescriptionItem label="Next visit">Nov 24, 09:30</DescriptionItem>
            <DescriptionItem label="Doctor">Dr. Becker</DescriptionItem>
            <DescriptionItem label="Phone"><bdi>+49 30 1234567</bdi></DescriptionItem>
            <DescriptionItem label="Allergies">Penicillin</DescriptionItem>
          </DescriptionList>
        </SheetBody>
        <SheetFooter>
          <SheetClose asChild><Button variant="outline">Close</Button></SheetClose>
          <Button>Edit record</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
