# Form page

Use when people create or edit one record and save it in one step.

- Group fields into FormSections, each with a title and a short description.
- Wrap every input in Field with FieldLabel, FieldControl and FieldMessage.
- Validate on submit, show errors inline and focus the first invalid field.
- Build the page on FormLayout: it holds the form, the sections, which scroll, and the ActionBar under them with Cancel and one submit button.

`form-page.tsx`:

```tsx
import {
  Button, Field, FieldControl, FieldLabel, FieldMessage, FormLayout, FormSection, Input, PageHeader,
  RadioGroup, RadioGroupItem, Textarea,
} from 'design-system'
import { useEffect, useRef, useState, type FormEvent } from 'react'

const missingName = 'Enter the patient name.'

export default function FormPage() {
  const formRef = useRef<HTMLFormElement>(null)
  const [name, setName] = useState('')
  const [error, setError] = useState<string>()
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (attempt > 0) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [attempt])

  function change(value: string) {
    setName(value)
    if (error) setError(value.trim() ? undefined : missingName)
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (name.trim()) return setError(undefined)
    setError(missingName)
    setAttempt((n) => n + 1)
  }

  return (
    <FormLayout
      ref={formRef}
      onSubmit={submit}
      header={<PageHeader title="New appointment" description="Fields marked with * are required." />}
      status={error ? 'Fix the errors above' : 'No changes yet'}
      actions={
        <>
          <Button type="button" variant="outline">Cancel</Button>
          <Button type="submit">Book appointment</Button>
        </>
      }
    >
      <FormSection title="Who and what" description="The patient and the reason for the visit.">
        <Field required error={error} className="col-span-full">
          <FieldLabel>Patient</FieldLabel>
          <FieldControl>
            <Input placeholder="Full name" value={name} onChange={(e) => change(e.target.value)} />
          </FieldControl>
          <FieldMessage />
        </Field>
        <Field>
          <FieldLabel>Appointment type</FieldLabel>
          <FieldControl>
            <RadioGroup>
              <RadioGroupItem value="check-up" label="Check-up" />
              <RadioGroupItem value="follow-up" label="Follow-up" />
              <RadioGroupItem value="vaccination" label="Vaccination" />
            </RadioGroup>
          </FieldControl>
        </Field>
      </FormSection>
      <FormSection title="Notes" description="Anything the doctor should know before the visit.">
        <Field className="col-span-full">
          <FieldLabel>Reason for visit</FieldLabel>
          <FieldControl>
            <Textarea placeholder="Symptoms or questions" />
          </FieldControl>
        </Field>
      </FormSection>
    </FormLayout>
  )
}
```
