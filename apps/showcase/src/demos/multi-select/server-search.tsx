import { Field, FieldControl, FieldLabel, FieldMessage, MultiSelect } from 'baseplate-ui'
import { useEffect, useRef, useState } from 'react'

const suppliers = [
  { value: 'nordwind', label: 'Nordwind GmbH', description: 'Kiel · 48 orders' },
  { value: 'hafen', label: 'Hafen Logistik', description: 'Bremen · 7 orders' },
  { value: 'weber', label: 'Weber & Söhne', description: 'Hamburg · 12 orders' },
  { value: 'webstuhl', label: 'Webstuhl AG', description: 'Blocked: unpaid invoices', disabled: true },
  { value: 'alpen', label: 'Alpen Medizintechnik', description: 'Munich · 3 orders' },
  { value: 'rhein', label: 'Rhein Laborbedarf', description: 'Cologne · 21 orders' },
]
const valueLabels = Object.fromEntries(suppliers.map((supplier) => [supplier.value, supplier.label]))
// The recent rows leave out the picks, which the list then shows under "Selected".
const recent = suppliers.slice(2, 4)

export default function ServerSearch() {
  const [value, setValue] = useState(['nordwind', 'hafen'])
  const [answer, setAnswer] = useState({ query: '', rows: recent })
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  // Stands in for a request to the product's server.
  function search(query: string) {
    clearTimeout(timer.current)
    if (!query) return setAnswer({ query: '', rows: recent })
    timer.current = setTimeout(
      () => setAnswer({ query, rows: suppliers.filter((supplier) => supplier.label.toLowerCase().includes(query.toLowerCase())) }),
      200,
    )
  }

  return (
    <Field help="Orders go to each of them." className="w-80">
      <FieldLabel>Suppliers</FieldLabel>
      <FieldControl>
        <MultiSelect
          options={answer.rows}
          resultsFor={answer.query}
          onQueryChange={search}
          value={value}
          valueLabels={valueLabels}
          onValueChange={setValue}
          placeholder="Choose suppliers"
          searchLabel="Search suppliers"
        />
      </FieldControl>
      <FieldMessage />
    </Field>
  )
}
