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
  Combobox, MultiSelect, NumberInput, RadioGroup, RadioGroupItem, Textarea, ContextualHelp, Link,
} from 'baseplate-ui'
import { useEffect, useRef, useState, type FormEvent } from 'react'

type Errors = { name?: string; price?: string; stock?: string }

const nameError = (name: string) => (name.trim() ? undefined : 'Enter the product name.')
const priceError = (price: number | null) =>
  price === null ? 'Enter the price.' : Number.isNaN(price) ? 'Enter a number, such as 49.90.' : price < 0 ? 'Enter 0 or more.' : undefined
const stockError = (stock: number | null) =>
  stock === null || (Number.isInteger(stock) && stock >= 0) ? undefined : 'Enter a whole number from 0.'
const categories = ['Shirts', 'Trousers', 'Jackets', 'Knitwear', 'Bags', 'Belts', 'Scarves', 'Shoes'].map((name) => ({ value: name.toLowerCase(), label: name }))
const suppliers = ['Nordwind Textil', 'Hafen Logistik', 'Weber & Söhne', 'Alpen Wolle', 'Rhein Stoffe', 'Elbe Leder', 'Isar Garne', 'Baltic Linen'].map((name) => ({ value: name.toLowerCase(), label: name }))
const recentSuppliers = suppliers.slice(0, 2).map((s) => ({ ...s, group: 'Recent' }))

export default function FormPage() {
  const formRef = useRef<HTMLFormElement>(null)
  const [name, setName] = useState('')
  const [price, setPrice] = useState<number | null>(null)
  const [stock, setStock] = useState<number | null>(0)
  const [supplier, setSupplier] = useState('')
  const [supplierLabel, setSupplierLabel] = useState<string>()
  const [found, setFound] = useState<{ query: string; rows: { value: string; label: string; group?: string }[] }>({ query: '', rows: recentSuppliers })
  const request = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [errors, setErrors] = useState<Errors>({})
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (attempt > 0) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [attempt])

  useEffect(() => () => clearTimeout(request.current), [])

  // Stands in for a request to the product's server.
  function searchSuppliers(query: string) {
    clearTimeout(request.current)
    if (!query) return setFound({ query: '', rows: recentSuppliers })
    request.current = setTimeout(
      () => setFound({ query, rows: suppliers.filter((s) => s.label.toLowerCase().includes(query.toLowerCase())) }),
      200,
    )
  }

  const check = (next: { name: string; price: number | null; stock: number | null }): Errors => ({
    name: nameError(next.name),
    price: priceError(next.price),
    stock: stockError(next.stock),
  })
  const recheck = (key: keyof Errors, next: Errors) => errors[key] && setErrors({ ...errors, [key]: next[key] })
  const hasErrors = Object.values(errors).some(Boolean)

  function submit(event: FormEvent) {
    event.preventDefault()
    const next = check({ name, price, stock })
    setErrors(next)
    if (Object.values(next).some(Boolean)) setAttempt((n) => n + 1)
  }

  return (
    <FormLayout
      ref={formRef}
      onSubmit={submit}
      header={<PageHeader title="New product" description="Fields marked with * are required." />}
      status={hasErrors ? 'Fix the errors above' : 'No changes yet'}
      actions={
        <>
          <Button type="button" variant="outline">Cancel</Button>
          <Button type="submit">Create product</Button>
        </>
      }
    >
      <FormSection title="Basics" description="The name and the kind of product.">
        <Field required error={errors.name} className="col-span-full">
          <FieldLabel>Product name</FieldLabel>
          <FieldControl>
            <Input placeholder="Linen shirt" value={name} onChange={(e) => {
              setName(e.target.value)
              recheck('name', check({ name: e.target.value, price, stock }))
            }} />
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
        <Field className="col-span-full" help="Optional. Type a name that is not listed yet to add it.">
          <FieldLabel>Supplier</FieldLabel>
          <FieldControl>
            <Combobox
              options={found.rows}
              resultsFor={found.query}
              onQueryChange={searchSuppliers}
              value={supplier}
              valueLabel={supplierLabel}
              onValueChange={(next) => {
                setSupplier(next)
                setSupplierLabel(found.rows.find((s) => s.value === next)?.label)
              }}
              clearable
              creatable
              placeholder="Choose a supplier"
              searchPlaceholder="Search suppliers"
            />
          </FieldControl>
          <FieldMessage />
        </Field>
      </FormSection>
      <FormSection title="Pricing" description="What the product costs and how many are in stock.">
        <Field required error={errors.price} help="Including VAT.">
          <FieldLabel
            contextualHelp={
              <ContextualHelp label="Price (EUR)" title="Price">
                Shown in the shop as entered. Discounts come off at checkout. <Link href="#tax">Tax settings</Link>
              </ContextualHelp>
            }
          >
            Price (EUR)
          </FieldLabel>
          <FieldControl>
            <NumberInput decimals={2} min={0} unit="EUR" placeholder="49.90" value={price} onValueChange={(next) => {
              setPrice(next)
              recheck('price', check({ name, price: next, stock }))
            }} />
          </FieldControl>
          <FieldMessage />
        </Field>
        <Field error={errors.stock}>
          <FieldLabel>Stock (pieces)</FieldLabel>
          <FieldControl>
            <NumberInput decimals={0} min={0} unit="pcs" value={stock} onValueChange={(next) => {
              setStock(next)
              recheck('stock', check({ name, price, stock: next }))
            }} />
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
