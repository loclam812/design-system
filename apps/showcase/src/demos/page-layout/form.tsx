import { Button, Field, FieldControl, FieldLabel, FieldMessage, FormLayout, FormSection, Input, PageHeader, Textarea } from 'design-system'
import { type FormEvent, useState } from 'react'

export default function Form() {
  const [error, setError] = useState<string>()
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const name = new FormData(event.currentTarget).get('patient')
    setError(name ? undefined : 'Enter the patient name.')
  }
  return (
    <FormLayout
      header={<PageHeader headingLevel={3} title="New appointment" description="Fields marked with * are required." />}
      status={error ? 'Fix the errors above' : 'No changes yet'}
      actions={<><Button type="button" variant="outline">Cancel</Button><Button type="submit">Book appointment</Button></>}
      onSubmit={submit}
    >
      <FormSection headingLevel={4} title="Patient" description="Who the appointment is for.">
        <Field required error={error} className="col-span-full">
          <FieldLabel>Patient</FieldLabel>
          <FieldControl><Input name="patient" placeholder="Full name" /></FieldControl>
          <FieldMessage />
        </Field>
      </FormSection>
      <FormSection headingLevel={4} title="Notes" description="Anything the doctor should know.">
        <Field className="col-span-full">
          <FieldLabel>Reason for visit</FieldLabel>
          <FieldControl><Textarea placeholder="Symptoms or questions" /></FieldControl>
        </Field>
      </FormSection>
    </FormLayout>
  )
}
