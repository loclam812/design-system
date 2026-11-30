import {
  Button, Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
  DialogTrigger, Field, FieldControl, FieldLabel, Input, toast,
} from 'design-system'
import { useState, type FormEvent } from 'react'

export default function SaveWithRequest() {
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)

  function save(event: FormEvent) {
    event.preventDefault()
    setPending(true)
    setTimeout(() => {
      setPending(false)
      setOpen(false)
      toast.success('Visit moved to 10:30')
    }, 1500)
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
      <DialogTrigger asChild><Button variant="secondary">Move visit</Button></DialogTrigger>
      <DialogContent>
        <form onSubmit={save} className="contents">
          <DialogHeader>
            <DialogTitle>Move visit</DialogTitle>
            <DialogDescription>The patient is notified by email.</DialogDescription>
          </DialogHeader>
          <DialogBody>
            <Field disabled={pending}>
              <FieldLabel>New time</FieldLabel>
              <FieldControl><Input type="time" defaultValue="10:30" /></FieldControl>
            </Field>
          </DialogBody>
          <DialogFooter>
            <DialogClose asChild><Button type="button" variant="outline" disabled={pending}>Cancel</Button></DialogClose>
            <Button type="submit" loading={pending}>Save</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
