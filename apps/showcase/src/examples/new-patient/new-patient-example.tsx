import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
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
  Stepper,
  toast,
} from 'design-system'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ClinicShell } from '../_shared/clinic-shell'

const steps = ['Personal details', 'Insurance', 'Review']
type Values = { name: string; born?: Date; insuranceNumber: string }
const empty: Values = { name: '', born: undefined, insuranceNumber: '' }
type Errors = Partial<Record<keyof Values, string>>

const insuranceInUse: Record<string, string> = { 'TK 1048822': 'Ana Weber' }

function check(step: number, values: Values): Errors {
  if (step === 0) {
    return {
      name: values.name.trim() ? undefined : 'Enter the full name.',
      born: values.born ? undefined : 'Pick the date of birth.',
    }
  }
  if (step === 1) return { insuranceNumber: values.insuranceNumber.trim() ? undefined : 'Enter the insurance number from the card.' }
  return {}
}

export function NewPatientExample() {
  const formRef = useRef<HTMLFormElement>(null)
  const [step, setStep] = useState(0)
  const [values, setValues] = useState<Values>(empty)
  const [errors, setErrors] = useState<Errors>({})
  const [attempt, setAttempt] = useState(0)
  const [saving, setSaving] = useState(false)
  const [serverError, setServerError] = useState<string>()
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

  function change<K extends keyof Values>(key: K, value: Values[K]) {
    setValues((current) => ({ ...current, [key]: value }))
    if (errors[key]) setErrors((current) => ({ ...current, [key]: check(step, { ...values, [key]: value })[key] }))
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
      toast.success(`${values.name} added to the patient list`)
      setValues(empty)
      go(0)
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

  return (
    <ClinicShell active="patients">
      <FormLayout
        ref={formRef}
        onSubmit={submit}
        header={<PageHeader title="New patient" description="Fields marked with * are required." />}
        status={Object.values(errors).some(Boolean) ? 'Fix the errors above' : undefined}
        actions={
          <>
            {step === 0
              ? <Button type="button" variant="outline">Cancel</Button>
              : <Button type="button" variant="outline" disabled={saving} onClick={() => go(step - 1)}>Back</Button>}
            <Button type="submit" loading={saving}>{step === steps.length - 1 ? 'Create patient' : 'Next'}</Button>
          </>
        }
      >
        <Stepper steps={steps} current={step} onStepSelect={saving ? undefined : go} />
        {step === 2 && serverError && (
          <Alert variant="danger" live>
            <AlertTitle>Could not create the patient</AlertTitle>
            <AlertDescription>{serverError}</AlertDescription>
          </Alert>
        )}
        {step === 0 && (
          <FormSection title="Personal details" description="As written on the insurance card.">
            {field('name', 'Full name', { placeholder: 'Clara Neumann', autoComplete: 'name' })}
            <Field required error={errors.born} className="col-span-full">
              <FieldLabel>Date of birth</FieldLabel>
              <FieldControl>
                <DatePicker
                  value={values.born ?? null}
                  onValueChange={(date) => change('born', date)}
                  placeholder="Pick a date"
                  locale="en-GB"
                  calendarProps={{ captionLayout: 'dropdown', startMonth: new Date(1920, 0), endMonth: new Date(), defaultMonth: new Date(1990, 0) }}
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
    </ClinicShell>
  )
}
