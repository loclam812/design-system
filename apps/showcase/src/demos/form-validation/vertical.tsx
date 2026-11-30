import { useRef, useState, type FormEvent } from 'react'
import {
  Button,
  Checkbox,
  Field,
  FieldControl,
  FieldGroup,
  FieldLabel,
  FieldMessage,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'design-system'

type Values = { name: string; email: string; insurance: string; type: string; consent: boolean }
type Errors = Partial<Record<keyof Values, string>>

const EMPTY: Values = { name: '', email: '', insurance: '', type: '', consent: false }
const VALID: Values = { name: 'Anna Weber', email: 'anna.weber@example.com', insurance: 'A123456789', type: 'Follow-up', consent: true }
const TYPES = ['General check-up', 'Follow-up', 'Blood test']
const ORDER: (keyof Values)[] = ['name', 'email', 'insurance', 'type', 'consent']

function validate(values: Values): Errors {
  const errors: Errors = {}
  if (!values.name.trim()) errors.name = 'Enter the patient name.'
  if (!values.email.trim()) errors.email = 'Enter an email address.'
  else if (!/^\S+@\S+\.\S+$/.test(values.email)) errors.email = 'Enter a valid email, like name@example.com.'
  if (!values.insurance.trim()) errors.insurance = 'Enter the insurance number.'
  else if (values.insurance.length !== 10) errors.insurance = 'Must be 10 characters.'
  if (!values.type) errors.type = 'Choose an appointment type.'
  if (!values.consent) errors.consent = 'Consent is required to book.'
  return errors
}

const HELP: Partial<Record<keyof Values, string>> = {
  name: 'As shown on the ID document.',
  insurance: '10 characters, e.g. A123456789.',
}

function Demo({ layout }: { layout: 'horizontal' | 'vertical' }) {
  const [values, setValues] = useState<Values>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [booked, setBooked] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)

  function update<K extends keyof Values>(key: K, value: Values[K]) {
    const next = { ...values, [key]: value }
    setValues(next)
    if (errors[key]) setErrors({ ...errors, [key]: validate(next)[key] })
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)
    setBooked(Object.keys(found).length === 0)
    const first = ORDER.find((key) => found[key])
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"],[data-field="${first}"]`)?.focus()
  }

  function reset() {
    setValues(EMPTY)
    setErrors({})
    setBooked(false)
  }

  const common = (key: keyof Values) => ({ error: errors[key], help: HELP[key] })

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} onReset={reset} className="grid w-full gap-4">
      <FieldGroup orientation={layout}>
        <Field {...common('name')} required>
          <FieldLabel>Patient name</FieldLabel>
          <FieldControl><Input name="name" data-field="name" autoComplete="off" value={values.name} onChange={(e) => update('name', e.target.value)} /></FieldControl>
          <FieldMessage />
        </Field>
        <Field {...common('email')} required>
          <FieldLabel>Email</FieldLabel>
          <FieldControl><Input name="email" data-field="email" type="email" autoComplete="off" value={values.email} onChange={(e) => update('email', e.target.value)} /></FieldControl>
          <FieldMessage />
        </Field>
        <Field {...common('insurance')} required>
          <FieldLabel>Insurance number</FieldLabel>
          <FieldControl><Input name="insurance" data-field="insurance" autoComplete="off" value={values.insurance} onChange={(e) => update('insurance', e.target.value)} /></FieldControl>
          <FieldMessage />
        </Field>
        <Field {...common('type')} required>
          <FieldLabel>Appointment type</FieldLabel>
          <Select value={values.type} onValueChange={(value) => update('type', value)}>
            <FieldControl>
              <SelectTrigger data-field="type"><SelectValue placeholder="Choose a type" /></SelectTrigger>
            </FieldControl>
            <SelectContent>
              {TYPES.map((type) => <SelectItem key={type} value={type}>{type}</SelectItem>)}
            </SelectContent>
          </Select>
          <FieldMessage />
        </Field>
        <Field {...common('consent')} className="col-span-full">
          <label className="flex items-start gap-2 text-small">
            <FieldControl>
              <Checkbox data-field="consent" checked={values.consent} onCheckedChange={(checked) => update('consent', checked === true)} className="mt-0.5" />
            </FieldControl>
            <span>I agree to the processing of health data for this visit. <span aria-hidden="true" className="text-danger">*</span></span>
          </label>
          <FieldMessage />
        </Field>
      </FieldGroup>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="ghost" size="sm" onClick={() => { setValues(VALID); setErrors({}); setBooked(false) }}>Demo: fill valid data</Button>
        <Button variant="outline" type="reset">Reset</Button>
        <Button type="submit">Book appointment</Button>
        {booked && <span role="status" className="text-small text-success-soft-fg">Appointment booked.</span>}
      </div>
    </form>
  )
}

export default function VerticalLayout() {
  return <Demo layout="vertical" />
}
