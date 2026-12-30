import { Combobox, type ComboboxOption, Field, FieldControl, FieldLabel, FieldMessage, Switch } from 'baseplate-ui'
import { useEffect, useRef, useState } from 'react'

const suppliers = [
  { value: 'nordwind', label: 'Nordwind GmbH', description: 'Kiel · 48 orders' },
  { value: 'hafen', label: 'Hafen Logistik', description: 'Bremen · 7 orders' },
  { value: 'weber', label: 'Weber & Söhne', description: 'Hamburg · 12 orders' },
  { value: 'webstuhl', label: 'Webstuhl AG', description: 'Blocked: unpaid invoices', disabled: true },
  { value: 'alpen', label: 'Alpen Medizintechnik', description: 'Munich · 3 orders' },
  { value: 'rhein', label: 'Rhein Laborbedarf', description: 'Cologne · 21 orders' },
]
const recent = suppliers.slice(0, 2).map((supplier) => ({ ...supplier, group: 'Recent' }))

export default function ServerSearch() {
  const [value, setValue] = useState('nordwind')
  // The saved record's label; a product has it from the record it loaded, not from the search.
  const [label, setLabel] = useState<string | undefined>('Nordwind GmbH')
  const [answer, setAnswer] = useState<{ query: string; rows: ComboboxOption[] }>({ query: '', rows: recent })
  const [failed, setFailed] = useState(false)
  const [noRecent, setNoRecent] = useState(false)
  const [slow, setSlow] = useState(false)
  const [fails, setFails] = useState(false)
  const query = useRef('')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  // Stands in for a request to the product's server.
  function search(text: string) {
    query.current = text
    clearTimeout(timer.current)
    setFailed(false)
    if (!text) return setAnswer({ query: '', rows: recent })
    timer.current = setTimeout(
      () => {
        if (fails) return setFailed(true)
        setAnswer({ query: text, rows: suppliers.filter((supplier) => supplier.label.toLowerCase().includes(text.toLowerCase())) })
      },
      slow ? 20_000 : 200,
    )
  }

  return (
    <div className="grid w-72 gap-4">
      <div className="grid gap-2">
        <label className="flex items-center gap-2 text-body"><Switch checked={noRecent} onCheckedChange={setNoRecent} /> No recent suppliers</label>
        <label className="flex items-center gap-2 text-body"><Switch checked={slow} onCheckedChange={setSlow} /> Slow answers</label>
        <label className="flex items-center gap-2 text-body"><Switch checked={fails} onCheckedChange={setFails} /> Search fails</label>
      </div>
      <Field help="Optional. Type a name that is not listed to use it.">
        <FieldLabel>Supplier</FieldLabel>
        <FieldControl>
          <Combobox
            options={noRecent && !answer.query ? [] : answer.rows}
            resultsFor={answer.query}
            onQueryChange={search}
            error={failed}
            onRetry={() => search(query.current)}
            value={value}
            valueLabel={label}
            onValueChange={(next) => {
              setValue(next)
              setLabel(answer.rows.find((supplier) => supplier.value === next)?.label)
            }}
            clearable
            creatable
            placeholder="Choose a supplier"
            searchPlaceholder="Search suppliers"
          />
        </FieldControl>
        <FieldMessage />
      </Field>
    </div>
  )
}
