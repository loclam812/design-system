import {
  ActionBar, Button, Field, FieldControl, FieldLabel, FormSection, Input, Page, PageHeader,
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from 'design-system'
import { useState } from 'react'

export default function FormPage() {
  const [dirty, setDirty] = useState(false)
  const touch = () => setDirty(true)
  return (
    <div className="flex min-h-dvh flex-col">
      <Page className="flex-1">
        <PageHeader headingLevel={3} title="New patient" description="Fields marked required must be filled before saving." />
        <div className="grid max-w-205 gap-6" onChange={touch}>
          <FormSection headingLevel={4} title="Personal details" description="As printed on the insurance card.">
            <Field required><FieldLabel>First name</FieldLabel><FieldControl><Input autoComplete="off" /></FieldControl></Field>
            <Field required><FieldLabel>Last name</FieldLabel><FieldControl><Input autoComplete="off" /></FieldControl></Field>
            <Field className="col-span-full"><FieldLabel>Date of birth</FieldLabel><FieldControl><Input placeholder="DD.MM.YYYY" /></FieldControl></Field>
          </FormSection>
          <FormSection headingLevel={4} title="Care team" description="Who looks after this patient.">
            <Field className="col-span-full">
              <FieldLabel>Primary doctor</FieldLabel>
              <Select onValueChange={touch}>
                <FieldControl><SelectTrigger><SelectValue placeholder="Choose a doctor" /></SelectTrigger></FieldControl>
                <SelectContent>
                  <SelectItem value="hahn">Dr. Hahn</SelectItem>
                  <SelectItem value="okafor">Dr. Okafor</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </FormSection>
        </div>
      </Page>
      <ActionBar status={dirty ? 'Unsaved changes' : 'All changes saved'}>
        <Button variant="outline">Cancel</Button>
        <Button>Save patient</Button>
      </ActionBar>
    </div>
  )
}
