import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader,
  AlertDialogTitle, Badge, Button, Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
  DialogTrigger, Field, FieldControl, FieldLabel, FieldMessage, Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow, toast,
} from 'baseplate-ui'
import { useRef, useState, type FormEvent } from 'react'
import { flushSync } from 'react-dom'

const rows = Array.from({ length: 40 }, (_, i) => ({
  code: `SUP-${1001 + i}`,
  name: `${['Nitrile gloves', 'Gauze swabs', 'Syringes 5 ml', 'Elastic bandage', 'Alcohol pads'][i % 5]}, pack ${i + 1}`,
  quantity: 10 + (i % 4) * 5,
  check: i % 7 === 3 ? 'Price changed' : 'Ready',
}))

const defaults = { supplier: 'nordwind', room: 'ground' }

export default function ImportProducts() {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState<'source' | 'check'>('source')
  const [pending, setPending] = useState(false)
  const [asking, setAsking] = useState(false)
  const [choice, setChoice] = useState(defaults)
  const panel = useRef<HTMLDivElement>(null)
  const supplierTrigger = useRef<HTMLButtonElement>(null)
  const rowsToCheck = useRef<HTMLDivElement>(null)
  const dirty = choice.supplier !== defaults.supplier || choice.room !== defaults.room

  function change(next: boolean) {
    if (pending) return
    if (next) {
      setStep('source')
      setChoice(defaults)
    } else if (dirty) return setAsking(true)
    setOpen(next)
  }

  function show(next: typeof step) {
    flushSync(() => setStep(next))
    // In a low window the whole panel scrolls; focus alone would put the new step's title out of view.
    ;(next === 'source' ? supplierTrigger : rowsToCheck).current?.focus({ preventScroll: true })
    if (panel.current) panel.current.scrollTop = 0
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (step === 'source') return show('check')
    setPending(true)
    setTimeout(() => {
      setPending(false)
      setOpen(false)
      toast.success(`${rows.length} products imported`)
    }, 1500)
  }

  return (
    <Dialog open={open} onOpenChange={change}>
      <DialogTrigger asChild><Button variant="secondary">Import products</Button></DialogTrigger>
      <DialogContent ref={panel} size="full">
        <form onSubmit={submit} className="contents">
          <DialogHeader>
            <DialogTitle>Import products</DialogTitle>
            <DialogDescription>
              {step === 'source' ? 'Step 1 of 2: choose what to import.' : `Step 2 of 2: check ${rows.length} rows before they are added to the stock list.`}
            </DialogDescription>
          </DialogHeader>
          <DialogBody>
            {step === 'source' ? (
              <div className="grid max-w-sm gap-4">
                <Field help="The price list the supplier sent last.">
                  <FieldLabel>Supplier</FieldLabel>
                  <Select value={choice.supplier} onValueChange={(supplier) => setChoice({ ...choice, supplier })}>
                    <FieldControl><SelectTrigger ref={supplierTrigger}><SelectValue /></SelectTrigger></FieldControl>
                    <SelectContent>
                      <SelectItem value="nordwind">Nordwind Medical</SelectItem>
                      <SelectItem value="praxis">Praxisbedarf Berlin</SelectItem>
                    </SelectContent>
                  </Select>
                  <FieldMessage />
                </Field>
                <Field help="Where the delivery is stored.">
                  <FieldLabel>Storage room</FieldLabel>
                  <Select value={choice.room} onValueChange={(room) => setChoice({ ...choice, room })}>
                    <FieldControl><SelectTrigger><SelectValue /></SelectTrigger></FieldControl>
                    <SelectContent>
                      <SelectItem value="ground">Ground floor</SelectItem>
                      <SelectItem value="lab">Laboratory</SelectItem>
                    </SelectContent>
                  </Select>
                  <FieldMessage />
                </Field>
              </div>
            ) : (
              <div ref={rowsToCheck} role="group" aria-label="Rows to check" tabIndex={-1}>
                <Table aria-label="New products">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Code</TableHead>
                      <TableHead>Product</TableHead>
                      <TableHead numeric>Quantity</TableHead>
                      <TableHead>Check</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rows.map((row) => (
                      <TableRow key={row.code}>
                        <TableCell>{row.code}</TableCell>
                        <TableCell><span className="font-medium">{row.name}</span></TableCell>
                        <TableCell numeric>{row.quantity}</TableCell>
                        <TableCell><Badge variant={row.check === 'Ready' ? 'success' : 'warning'}>{row.check}</Badge></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </DialogBody>
          <DialogFooter>
            {step === 'check' && <Button variant="ghost" disabled={pending} onClick={() => show('source')}>Back</Button>}
            <DialogClose asChild><Button variant="outline" disabled={pending}>Cancel</Button></DialogClose>
            {/* One button for both steps: the second press of a double press on "Next" must not start the import. */}
            <Button
              type="submit"
              loading={pending}
              onMouseDown={(event) => event.detail > 1 && event.preventDefault()}
              onClick={(event) => event.detail > 1 && event.preventDefault()}
            >{step === 'source' ? 'Next' : 'Import'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
      <AlertDialog open={asking} onOpenChange={setAsking}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard changes?</AlertDialogTitle>
            <AlertDialogDescription>
              You changed what to import. <strong>Nothing is imported</strong> and your choices are lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep editing</AlertDialogCancel>
            <AlertDialogAction variant="danger" onClick={() => setOpen(false)}>Discard</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  )
}
