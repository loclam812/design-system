import {
  Alert,
  AlertDescription,
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertTitle,
  Button,
  dateProblem,
  DatePicker,
  DescriptionItem,
  DescriptionList,
  Field,
  FieldControl,
  FieldLabel,
  FieldMessage,
  FormLayout,
  FormSection,
  Input,
  PageHeader,
  StatePage,
  Stepper,
  toast,
} from 'baseplate-ui'
import { CircleCheck } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ClinicShell } from '../_shared/clinic-shell'

const steps = ['Personal details', 'Insurance', 'Review']
type Values = { name: string; born: Date | null; insuranceNumber: string }
const empty: Values = { name: '', born: null, insuranceNumber: '' }
type Errors = Partial<Record<keyof Values, string>>

const insuranceInUse: Record<string, string> = { 'TK 1048822': 'Ana Weber' }

const earliestBirth = new Date(1900, 0, 1)

function bornError(born: Date | null) {
  if (!born) return 'Enter the date of birth.'
  const problem = dateProblem(born, { min: earliestBirth, max: new Date() })
  if (problem === 'invalid') return 'Enter a date like 24/12/1984.'
  if (problem === 'min') return 'Choose a date from 01/01/1900.'
  if (problem) return 'Choose today or an earlier day.'
}

function check(step: number, values: Values): Errors {
  if (step === 0) {
    return {
      name: values.name.trim() ? undefined : 'Enter the full name.',
      born: bornError(values.born),
    }
  }
  if (step === 1) return { insuranceNumber: values.insuranceNumber.trim() ? undefined : 'Enter the insurance number from the card.' }
  return {}
}

const leaveToList = () => toast('Left the new patient flow', { description: 'In the product, Cancel returns to the patient list.' })

export function NewPatientExample({ onLeave = leaveToList }: { state?: string; onLeave?: () => void }) {
  const formRef = useRef<HTMLFormElement>(null)
  const [step, setStep] = useState(0)
  const [values, setValues] = useState<Values>(empty)
  const [errors, setErrors] = useState<Errors>({})
  const [attempt, setAttempt] = useState(0)
  const [saving, setSaving] = useState(false)
  const [serverError, setServerError] = useState<string>()
  const [discarding, setDiscarding] = useState(false)
  const [created, setCreated] = useState<string>()
  const moved = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  useEffect(() => {
    if (attempt > 0) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [attempt])

  useEffect(() => {
    if (!moved.current) return
    const heading = formRef.current?.querySelector<HTMLElement>('[data-slot=form-section] h2')
    heading?.setAttribute('tabindex', '-1')
    heading?.focus()
  }, [step])

  function go(next: number) {
    moved.current = true
    setErrors({})
    setServerError(undefined)
    setStep(next)
  }

  const typed = Boolean(values.name || values.born || values.insuranceNumber)
  const doneRef = useRef<HTMLDivElement>(null)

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

  function restart() {
    setValues(empty)
    setDiscarding(false)
    setCreated(undefined)
    go(0)
  }

  function leave() {
    restart()
    onLeave()
  }

  function cancel() {
    if (typed) setDiscarding(true)
    else leave()
  }

  function change<K extends keyof Values>(key: K, value: Values[K]) {
    setValues((current) => ({ ...current, [key]: value }))
    // After a submit every field stays checked: a half-typed year can read as a date and clear an error too early.
    if (key in errors) setErrors((current) => ({ ...current, [key]: check(step, { ...values, [key]: value })[key] }))
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    const found = check(step, values)
    if (Object.values(found).some(Boolean)) {
      setErrors(found)
      setAttempt((n) => n + 1)
      return
    }
    if (step < steps.length - 1) return go(step + 1)
    setSaving(true)
    setServerError(undefined)
    timer.current = setTimeout(() => {
      setSaving(false)
      const owner = insuranceInUse[values.insuranceNumber.trim()]
      if (owner) return setServerError(`This insurance number belongs to ${owner}.`)
      setCreated(values.name)
    }, 600)
  }

  const field = (key: 'name' | 'insuranceNumber', label: string, props: { placeholder?: string; autoComplete?: string }) => (
    <Field required error={errors[key]} className="col-span-full">
      <FieldLabel>{label}</FieldLabel>
      <FieldControl>
        <Input value={values[key]} onChange={(e) => change(key, e.target.value)} {...props} />
      </FieldControl>
      <FieldMessage />
    </Field>
  )

  if (created) {
    return (
      <ClinicShell active="patients">
        <div ref={doneRef} className="contents">
          <StatePage
            icon={<CircleCheck />}
            title={`${created} was added`}
            description="The record is ready. In the product this step opens it directly."
            actions={
              <>
                <Button type="button" onClick={() => toast('Opening the record', { description: 'In the product, this step opens the new record directly.' })}>Open record</Button>
                <Button type="button" variant="outline" onClick={restart}>Add another</Button>
              </>
            }
          />
        </div>
      </ClinicShell>
    )
  }

  return (
    <ClinicShell active="patients">
      <FormLayout
        ref={formRef}
        onSubmit={submit}
        header={<PageHeader title="New patient" description="Fields marked with * are required." />}
        status={Object.values(errors).some(Boolean) ? 'Fix the errors above' : undefined}
        leading={<Button type="button" variant="ghost" disabled={saving} onClick={cancel}>Cancel</Button>}
        stepper={<Stepper steps={steps} current={step} onStepSelect={saving ? undefined : go} />}
        actions={
          <>
            {step > 0 && <Button type="button" variant="outline" disabled={saving} onClick={() => go(step - 1)}>Back</Button>}
            <Button type="submit" loading={saving}>{step === steps.length - 1 ? 'Create patient' : 'Next'}</Button>
          </>
        }
      >
        {step === 2 && serverError && (
          <Alert variant="danger" live>
            <AlertTitle>Could not create the patient</AlertTitle>
            <AlertDescription>{serverError}</AlertDescription>
          </Alert>
        )}
        {step === 0 && (
          <FormSection title="Personal details" description="As written on the insurance card.">
            {field('name', 'Full name', { placeholder: 'Clara Neumann', autoComplete: 'name' })}
            <Field required error={errors.born} help="Day/Month/Year, e.g. 24/12/1984" className="col-span-full">
              <FieldLabel>Date of birth</FieldLabel>
              <FieldControl>
                <DatePicker
                  value={values.born}
                  onValueChange={(date) => change('born', date)}
                  locale="en-GB"
                  min={earliestBirth}
                  max={new Date()}
                  calendarProps={{ captionLayout: 'dropdown', defaultMonth: new Date(1990, 0) }}
                />
              </FieldControl>
              <FieldMessage />
            </Field>
          </FormSection>
        )}
        {step === 1 && (
          <FormSection title="Insurance" description="The provider and number from the card.">
            {field('insuranceNumber', 'Insurance number', { placeholder: 'TK 1234567' })}
          </FormSection>
        )}
        {step === 2 && (
          <FormSection title="Review" description="Check the details before you create the record.">
            <DescriptionList className="col-span-full">
              <DescriptionItem label="Full name">{values.name}</DescriptionItem>
              <DescriptionItem label="Date of birth">{values.born?.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</DescriptionItem>
              <DescriptionItem label="Insurance number">{values.insuranceNumber}</DescriptionItem>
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
    </ClinicShell>
  )
}
