import {
  AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
  Button, Field, FieldControl, FieldLabel, FieldMessage, Input, Sheet, SheetBody, SheetClose, SheetContent, SheetDescription,
  SheetFooter, SheetHeader, SheetTitle, SheetTrigger, Textarea, toast,
} from 'baseplate-ui'
import { useRef, useState, type FormEvent } from 'react'

const initial = { title: 'Referral cardiology', note: '' }

export default function DocumentDetails() {
  const [open, setOpen] = useState(false)
  const [asking, setAsking] = useState(false)
  const [pending, setPending] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [saved, setSaved] = useState(initial)
  const [draft, setDraft] = useState(initial)
  const titleInput = useRef<HTMLInputElement>(null)
  const missing = !draft.title.trim()
  const dirty = draft.title !== saved.title || draft.note !== saved.note

  function change(next: boolean) {
    if (pending) return
    if (next) {
      setDraft(saved)
      setSubmitted(false)
    } else if (dirty) return setAsking(true)
    setOpen(next)
  }

  function save(event?: FormEvent) {
    event?.preventDefault()
    setSubmitted(true)
    if (missing) {
      setAsking(false)
      titleInput.current?.focus()
      return
    }
    setPending(true)
    setTimeout(() => {
      setSaved(draft)
      setPending(false)
      setAsking(false)
      setOpen(false)
      toast.success('Document saved')
    }, 1500)
  }

  return (
    <Sheet open={open} onOpenChange={change}>
      <SheetTrigger asChild><Button variant="secondary">Open document</Button></SheetTrigger>
      <SheetContent size="xl">
        <SheetHeader>
          <SheetTitle>Referral cardiology.pdf</SheetTitle>
          <SheetDescription>Anna Weber · added Sep 02, 2026</SheetDescription>
        </SheetHeader>
        <form onSubmit={save} noValidate className="contents">
          <SheetBody>
            <div className="grid items-start gap-5 md:grid-cols-3">
              <div role="img" aria-label="Preview of Referral cardiology.pdf" className="grid aspect-3/4 md:col-span-2 content-start gap-3 rounded-md border border-border bg-surface-2 p-6">
                {Array.from({ length: 14 }, (_, i) => <div key={i} className={i % 4 === 3 ? 'h-2 w-2/3 rounded-sm bg-surface-3' : 'h-2 rounded-sm bg-surface-3'} />)}
              </div>
              <div className="grid gap-4">
                <Field required disabled={pending} error={submitted && missing ? 'Enter a title.' : undefined} help="Shown in the patient's document list.">
                  <FieldLabel>Title</FieldLabel>
                  <FieldControl><Input ref={titleInput} value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} /></FieldControl>
                  <FieldMessage />
                </Field>
                <Field disabled={pending}>
                  <FieldLabel>Note for the care team</FieldLabel>
                  <FieldControl><Textarea value={draft.note} onChange={(event) => setDraft({ ...draft, note: event.target.value })} /></FieldControl>
                </Field>
              </div>
            </div>
          </SheetBody>
          <SheetFooter>
            <SheetClose asChild><Button variant="outline" disabled={pending}>Cancel</Button></SheetClose>
            <Button type="submit" loading={pending}>Save</Button>
          </SheetFooter>
        </form>
      </SheetContent>
      <AlertDialog open={asking} onOpenChange={(next) => !pending && setAsking(next)}>
        <AlertDialogContent
          showClose
          onCloseAutoFocus={(event) => {
            if (!submitted || !missing) return
            event.preventDefault()
            titleInput.current?.focus()
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>Save changes?</AlertDialogTitle>
            <AlertDialogDescription>
              You edited <strong>Referral cardiology.pdf</strong>. Unsaved changes are lost if you discard them.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction variant="outline" disabled={pending} onClick={() => setOpen(false)}>Discard</AlertDialogAction>
            <AlertDialogAction autoFocus loading={pending} onClick={(event) => { event.preventDefault(); save() }}>Save changes</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Sheet>
  )
}
