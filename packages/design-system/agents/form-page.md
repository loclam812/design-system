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
  MultiSelect, RadioGroup, RadioGroupItem, Textarea,
} from 'design-system'
import { useEffect, useRef, useState, type FormEvent } from 'react'

const missingName = 'Enter the product name.'
const categories = ['Shirts', 'Trousers', 'Jackets', 'Knitwear', 'Bags', 'Belts', 'Scarves', 'Shoes'].map((name) => ({ value: name.toLowerCase(), label: name }))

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
      header={<PageHeader title="New product" description="Fields marked with * are required." />}
      status={error ? 'Fix the errors above' : 'No changes yet'}
      actions={
        <>
          <Button type="button" variant="outline">Cancel</Button>
          <Button type="submit">Create product</Button>
        </>
      }
    >
      <FormSection title="Basics" description="The name and the kind of product.">
        <Field required error={error} className="col-span-full">
          <FieldLabel>Product name</FieldLabel>
          <FieldControl>
            <Input placeholder="Linen shirt" value={name} onChange={(e) => change(e.target.value)} />
          </FieldControl>
          <FieldMessage />
        </Field>
        <Field>
          <FieldLabel>Kind</FieldLabel>
          <FieldControl>
            <RadioGroup>
              <RadioGroupItem value="physical" label="Physical" />
              <RadioGroupItem value="digital" label="Digital" />
              <RadioGroupItem value="service" label="Service" />
            </RadioGroup>
          </FieldControl>
        </Field>
        <Field className="col-span-full" help="Shoppers find the product under each one.">
          <FieldLabel>Categories</FieldLabel>
          <FieldControl>
            <MultiSelect options={categories} defaultValue={['shirts']} placeholder="Choose categories" />
          </FieldControl>
          <FieldMessage />
        </Field>
      </FormSection>
      <FormSection title="Description" description="What buyers read on the product page.">
        <Field className="col-span-full">
          <FieldLabel>Description</FieldLabel>
          <FieldControl>
            <Textarea placeholder="Materials, sizes or what is included" />
          </FieldControl>
        </Field>
      </FormSection>
    </FormLayout>
  )
}
```
