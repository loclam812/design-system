# Multi-step flow

Use when people create one record in ordered steps: a later step depends on an earlier answer, a server check sits between steps, or the form passes about 12 fields.

- Build the page on FormLayout and pass the Stepper in `stepper`; each step is one or two FormSections.
- Next validates the step, shows errors inline and focuses the first invalid field; after Next or Back, focus moves to the new step heading.
- Cancel on every step (left), Back from step 2, Next or the final Create (right); Cancel with anything typed asks "Discard …?" first.
- Values stay when people go back or choose a done step; a server error on the last step shows an Alert above the fields and keeps them.
- After Create, open the record the flow made, with a success toast. Keep the step in state, not the URL.

`flow-page.tsx`:

```tsx
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, Button, DescriptionItem, DescriptionList, Field, FieldControl, FieldLabel,
  FieldMessage, FormLayout, FormSection, Input, PageHeader, StatePage, Stepper, toast,
} from 'design-system'
import { CircleCheck } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'

const steps = ['Personal details', 'Insurance', 'Review']
const empty = { name: '', insurance: '' }
type Values = typeof empty

const requiredOn: Record<number, { key: keyof Values; message: string } | undefined> = {
  0: { key: 'name', message: 'Enter the full name.' },
  1: { key: 'insurance', message: 'Enter the insurance number from the card.' },
}

export default function FlowPage() {
  const formRef = useRef<HTMLFormElement>(null)
  const moved = useRef(false)
  const [step, setStep] = useState(0)
  const [values, setValues] = useState(empty)
  const [error, setError] = useState<string>()
  const [discarding, setDiscarding] = useState(false)
  const [created, setCreated] = useState(false)
  const doneRef = useRef<HTMLDivElement>(null)
  const typed = Boolean(values.name || values.insurance)

  useEffect(() => {
    if (!typed || created) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [typed, created])

  useEffect(() => {
    const heading = doneRef.current?.querySelector<HTMLElement>('h1')
    heading?.setAttribute('tabindex', '-1')
    heading?.focus()
  }, [created])

  useEffect(() => {
    if (!moved.current) return
    const heading = formRef.current?.querySelector<HTMLElement>('[data-slot=form-section] h2')
    heading?.setAttribute('tabindex', '-1')
    heading?.focus()
  }, [step])

  function go(next: number) {
    moved.current = true
    setError(undefined)
    setStep(next)
  }

  function restart() {
    setValues(empty)
    setDiscarding(false)
    setCreated(false)
    go(0)
  }

  function leave() {
    restart()
    toast('Left the new patient flow', { description: 'In the product, Cancel returns to the patient list.' })
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    const required = requiredOn[step]
    if (required && !values[required.key].trim()) {
      setError(required.message)
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
      return
    }
    if (step < steps.length - 1) return go(step + 1)
    setCreated(true)
  }

  if (created) {
    return (
      <div ref={doneRef} className="contents">
        <StatePage
          icon={<CircleCheck />}
          title={`${values.name} was added`}
          description="In the product, open the record the flow created here, with a success toast."
          actions={<Button variant="outline" onClick={restart}>Add another</Button>}
        />
      </div>
    )
  }

  const field = (key: keyof Values, label: string) => (
    <Field required error={error} className="col-span-full">
      <FieldLabel>{label}</FieldLabel>
      <FieldControl>
        <Input
          value={values[key]}
          onChange={(e) => {
            setValues({ ...values, [key]: e.target.value })
            if (error && e.target.value.trim()) setError(undefined)
          }}
        />
      </FieldControl>
      <FieldMessage />
    </Field>
  )

  return (
    <>
      <FormLayout
        ref={formRef}
        onSubmit={submit}
        header={<PageHeader title="New patient" description="Fields marked with * are required." />}
        stepper={<Stepper steps={steps} current={step} onStepSelect={go} />}
        actions={
          <>
            <Button type="button" variant="ghost" className="order-first" onClick={() => (typed ? setDiscarding(true) : leave())}>
              Cancel
            </Button>
            {step > 0 && <Button type="button" variant="outline" onClick={() => go(step - 1)}>Back</Button>}
            <Button type="submit">{step === steps.length - 1 ? 'Create patient' : 'Next'}</Button>
          </>
        }
      >
        {step === 0 && <FormSection title="Personal details" description="As written on the insurance card.">{field('name', 'Full name')}</FormSection>}
        {step === 1 && <FormSection title="Insurance" description="The number from the card.">{field('insurance', 'Insurance number')}</FormSection>}
        {step === 2 && (
          <FormSection title="Review" description="Check the details before you create the record.">
            <DescriptionList className="col-span-full">
              <DescriptionItem label="Full name">{values.name}</DescriptionItem>
              <DescriptionItem label="Insurance number">{values.insurance}</DescriptionItem>
            </DescriptionList>
          </FormSection>
        )}
      </FormLayout>
      <AlertDialog open={discarding} onOpenChange={setDiscarding}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard new patient?</AlertDialogTitle>
            <AlertDialogDescription>What you typed is lost. Nothing was saved yet.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep editing</AlertDialogCancel>
            <AlertDialogAction variant="danger" onClick={leave}>Discard</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
```
