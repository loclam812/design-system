import { Field, FieldControl, FieldLabel, FieldMessage, MultiSelect, type MultiSelectOption } from 'design-system'
import { useState } from 'react'

const categories: MultiSelectOption[] = [
  { value: 'shirts', label: 'Shirts', group: 'Clothing' },
  { value: 'trousers', label: 'Trousers', group: 'Clothing' },
  { value: 'jackets', label: 'Jackets', group: 'Clothing' },
  { value: 'knitwear', label: 'Knitwear', group: 'Clothing' },
  { value: 'bags', label: 'Bags', group: 'Accessories' },
  { value: 'belts', label: 'Belts', group: 'Accessories' },
  { value: 'scarves', label: 'Scarves', group: 'Accessories' },
  { value: 'linen', label: 'Linen', group: 'Material' },
  { value: 'wool', label: 'Wool', group: 'Material' },
  { value: 'cotton', label: 'Cotton', group: 'Material' },
]

export default function Categories() {
  const [value, setValue] = useState(['shirts', 'linen'])
  return (
    <Field required help="Shoppers find the product under each one." className="w-80">
      <FieldLabel>Categories</FieldLabel>
      <FieldControl>
        <MultiSelect options={categories} value={value} onValueChange={setValue} placeholder="Choose categories" />
      </FieldControl>
      <FieldMessage />
    </Field>
  )
}
