import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  Checkbox,
  Combobox,
  DatePicker,
  Field,
  FieldControl,
  FieldLabel,
  FieldMessage,
  FormLayout,
  FormSection,
  PageHeader,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
  TimePicker,
  timeSlots,
  toast,
} from 'baseplate-ui'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ClinicShell } from '../_shared/clinic-shell'
import { appointmentTypes, bookedSlots, doctors, findPatients, recentPatients } from './data'

interface Values {
  patient: string
  type: string
  doctor: string
  date: Date | null
  time: string | null
  reason: string
  reminder: boolean
}

const empty: Values = { patient: '', type: '', doctor: '', date: null, time: null, reason: '', reminder: true }

type Errors = Partial<Record<'patient' | 'type' | 'doctor' | 'date' | 'time', string>>

function startOfToday() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return today
}

function dateError(date: Date | null) {
  if (!date) return 'Enter the date.'
  if (Number.isNaN(date.getTime())) return 'Enter a date like 24/12/2026.'
  if (date < startOfToday()) return 'Choose today or a later day.'
}

function validate(v: Values): Errors {
  const errors: Errors = {}
  if (!v.patient) errors.patient = 'Choose a patient.'
  if (!v.type) errors.type = 'Choose an appointment type.'
  if (!v.doctor) errors.doctor = 'Choose a doctor.'
  const date = dateError(v.date)
  if (date) errors.date = date
  if (!v.time) errors.time = 'Pick a time.'
  return errors
}

export function BookingFormExample() {
  const formRef = useRef<HTMLFormElement>(null)
  const [values, setValues] = useState<Values>(empty)
  const [errors, setErrors] = useState<Errors>({})
  const [checked, setChecked] = useState(false)
  const [saving, setSaving] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [booked, setBooked] = useState<string>()
  const [confirmDiscard, setConfirmDiscard] = useState(false)
  // An invalid Date serialises as null, the same as an empty field.
  const dirty = JSON.stringify({ ...values, date: values.date && String(values.date) }) !== JSON.stringify(empty)
  const [found, setFound] = useState<{ query: string; rows: { value: string; label: string; group?: string }[] }>({ query: '', rows: recentPatients })
  const [patientLabel, setPatientLabel] = useState<string>()
  const request = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(request.current), [])

  // Stands in for a request to the product's server.
  function searchPatients(query: string) {
    clearTimeout(request.current)
    if (!query) return setFound({ query: '', rows: recentPatients })
    request.current = setTimeout(() => setFound({ query, rows: findPatients(query) }), 200)
  }

  useEffect(() => {
    if (attempt > 0) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [attempt])

  function change(patch: Partial<Values>) {
    const next = { ...values, ...patch }
    if (patch.doctor && patch.doctor !== values.doctor) next.time = null
    setValues(next)
    if (checked) setErrors(validate(next))
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)
    setChecked(true)
    if (Object.keys(found).length > 0) {
      setAttempt((n) => n + 1)
      return
    }
    setSaving(true)
    setTimeout(() => {
      setSaving(false)
      const who = patientLabel!.split(' (')[0]
      setBooked(`${who}, ${values.date!.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} at ${values.time}`)
      setValues(empty)
      setChecked(false)
      toast.success('Appointment booked')
    }, 600)
  }

  const minutes = appointmentTypes.find((t) => t.value === values.type)?.minutes ?? 15

  return (
    <ClinicShell active="booking">
      <FormLayout
        ref={formRef}
        onSubmit={submit}
        header={<PageHeader title="New appointment" description="Fields marked with * are required." />}
        status={saving ? 'Saving…' : dirty ? 'Unsaved changes' : 'No changes yet'}
        actions={
          <>
            <Button type="button" variant="outline" onClick={() => (dirty ? setConfirmDiscard(true) : undefined)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Book appointment
            </Button>
          </>
        }
      >
        {booked && (
          <Alert variant="success" live>
            <AlertTitle>Appointment booked</AlertTitle>
            <AlertDescription>{booked}. A confirmation goes to the patient by email.</AlertDescription>
          </Alert>
        )}
        <FormSection title="Who and what" description="The patient and the reason for the visit.">
          <Field required error={errors.patient} className="col-span-full">
            <FieldLabel>Patient</FieldLabel>
            <FieldControl>
              <Combobox
                options={found.rows}
                resultsFor={found.query}
                onQueryChange={searchPatients}
                value={values.patient}
                valueLabel={patientLabel}
                onValueChange={(patient) => {
                  setPatientLabel(found.rows.find((p) => p.value === patient)?.label)
                  change({ patient })
                }}
                placeholder="Search by name or insurance"
                searchPlaceholder="Search patients"
                emptyText="No patient found."
              />
            </FieldControl>
            <FieldMessage />
          </Field>
          <Field required error={errors.type}>
            <FieldLabel>Appointment type</FieldLabel>
            <Select value={values.type} onValueChange={(type) => change({ type })}>
              <FieldControl>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a type" />
                </SelectTrigger>
              </FieldControl>
              <SelectContent>
                {appointmentTypes.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label} · {t.minutes} min
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldMessage />
          </Field>
          <Field required error={errors.doctor}>
            <FieldLabel>Doctor</FieldLabel>
            <Select value={values.doctor} onValueChange={(doctor) => change({ doctor })}>
              <FieldControl>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a doctor" />
                </SelectTrigger>
              </FieldControl>
              <SelectContent>
                {doctors.map((d) => (
                  <SelectItem key={d.value} value={d.value}>
                    {d.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldMessage />
          </Field>
          <Field className="col-span-full">
            <FieldLabel>Reason for visit</FieldLabel>
            <FieldControl>
              <Textarea placeholder="Symptoms or questions the doctor should know about" value={values.reason} onChange={(e) => change({ reason: e.target.value })} />
            </FieldControl>
          </Field>
        </FormSection>
        <FormSection title="When" description={`Slots are ${minutes} minutes. Booked times are struck through.`}>
          <Field required error={errors.date} help="Day/Month/Year, e.g. 24/12/2026">
            <FieldLabel>Date</FieldLabel>
            <FieldControl>
              <DatePicker value={values.date} onValueChange={(date) => change({ date })} locale="en-GB" min={startOfToday()} />
            </FieldControl>
            <FieldMessage />
          </Field>
          <Field required error={errors.time} help={values.doctor ? undefined : 'Choose a doctor to see free times.'}>
            <FieldLabel>Time</FieldLabel>
            <FieldControl>
              <TimePicker
                slots={timeSlots('08:00', '16:00', 15)}
                disabledSlots={values.doctor ? bookedSlots[values.doctor] : undefined}
                value={values.time}
                onValueChange={(time) => change({ time })}
                placeholder="Pick a time"
                disabled={!values.doctor}
              />
            </FieldControl>
            <FieldMessage />
          </Field>
        </FormSection>
        <FormSection title="Reminder" description="Sent to the patient the day before.">
          <Checkbox
            className="col-span-full"
            label="Email reminder"
            checked={values.reminder}
            onCheckedChange={(checked) => change({ reminder: checked === true })}
          />
        </FormSection>
      </FormLayout>
      <AlertDialog open={confirmDiscard} onOpenChange={setConfirmDiscard}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard this booking?</AlertDialogTitle>
            <AlertDialogDescription>The details you entered will be lost.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep editing</AlertDialogCancel>
            <AlertDialogAction
              variant="danger"
              onClick={() => {
                setValues(empty)
                setErrors({})
                setChecked(false)
              }}
            >
              Discard
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ClinicShell>
  )
}
