import { Button, Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from 'design-system'

export default function ScrollingBody() {
  return (
    <Dialog>
      <DialogTrigger asChild><Button variant="secondary">Visit notes</Button></DialogTrigger>
      <DialogContent size="lg" className="max-h-105">
        <DialogHeader>
          <DialogTitle>Visit notes</DialogTitle>
          <DialogDescription>Long content scrolls inside the body. The header and footer stay in view.</DialogDescription>
        </DialogHeader>
        <DialogBody className="grid gap-3">
          {Array.from({ length: 12 }, (_, i) => (
            <p key={i} className="text-body">Note {i + 1}: check-up finished, blood pressure normal, next visit in six months.</p>
          ))}
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild><Button>Done</Button></DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
