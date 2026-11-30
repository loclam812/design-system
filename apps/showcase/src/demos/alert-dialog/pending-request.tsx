import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFacts, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger, Button, toast,
} from 'design-system'
import { useState, type MouseEvent } from 'react'

export default function PendingRequest() {
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)

  function cancelAppointment(event: MouseEvent) {
    event.preventDefault()
    setPending(true)
    setTimeout(() => {
      setPending(false)
      setOpen(false)
      toast.success('Appointment cancelled')
    }, 1500)
  }

  return (
    <AlertDialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
      <AlertDialogTrigger asChild><Button variant="secondary">Cancel appointment</Button></AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Cancel appointment?</AlertDialogTitle>
          <AlertDialogDescription>
            <AlertDialogFacts>Anna Weber · 09:30, Nov 24 · Dr. Becker</AlertDialogFacts>
            The patient will get a cancellation email. <strong>This can't be undone.</strong>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Keep appointment</AlertDialogCancel>
          <AlertDialogAction variant="danger" loading={pending} onClick={cancelAppointment}>Cancel appointment</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
